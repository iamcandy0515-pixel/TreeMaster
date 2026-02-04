import { supabase } from './supabase';
import { Tree, TreeDetail, TreeSection, SectionType, ConfusionGroup, ExpertTip } from '@/types/db';

// Explicit column lists to avoid schema cache issues
// Minimal columns to ensure stability (removed description, status, dates)
const TREE_COLS = 'id, name, scientific_name, main_image_url';
const SECTION_COLS = 'id, tree_id, section_type, image_url, content, is_enabled';

export const TreeService = {
  // 1. Fetch all trees for admin list
  async getAllTrees() {
    const { data, error } = await supabase
      .from('trees')
      .select(TREE_COLS)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as Tree[];
  },

  // 1.0 Fetch tree statistics for admin dashboard
  async getTreeStats() {
    const { data, error } = await supabase
      .from('trees')
      .select('status');
    
    if (error) throw error;

    const total = data ? data.length : 0;
    const published = data ? data.filter(t => t.status === 'published').length : 0;
    const draft = data ? data.filter(t => t.status === 'draft').length : 0;
    const archived = data ? data.filter(t => t.status === 'archived').length : 0;

    return { total, published, draft, archived };
  },

  // 1.0.1 Fetch tree by name with all its sections
  async getTreeByName(name: string): Promise<TreeDetail | null> {
    const { data, error } = await supabase
      .from('trees')
      .select(`${TREE_COLS}, sections:tree_sections(${SECTION_COLS})`)
      .ilike('name', `%${name}%`)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const sectionsMap: TreeDetail['sections'] = {};
    (data as any).sections?.forEach((sec: any) => {
      sectionsMap[sec.section_type as SectionType] = sec as TreeSection;
    });

    return { ...data, sections: sectionsMap } as TreeDetail;
  },

  // 1.1 Fetch lightweight tree list for encyclopedia
  async getTreesForList() {
    const { data, error } = await supabase
      .from('trees')
      .select('id, name, scientific_name, main_image_url, status')
      .eq('status', 'published')
      .order('name', { ascending: true });
    
    if (error) throw error;
    return data as Tree[];
  },

  // 2. Fetch single tree with details in a single query (Join)
  async getTreeById(id: string): Promise<TreeDetail | null> {
    const { data, error } = await supabase
      .from('trees')
      .select(`${TREE_COLS}, sections:tree_sections(${SECTION_COLS})`)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return null;

    // Transform sections array to object map
    const sectionsMap: TreeDetail['sections'] = {};
    (data as any).sections?.forEach((sec: any) => {
      sectionsMap[sec.section_type as SectionType] = sec as TreeSection;
    });

    return { ...data, sections: sectionsMap } as TreeDetail;
  },

  // 2.1 Fetch efficient quiz data (Target + Distractors)
  async getQuizData(targetId?: string): Promise<{ quizTree: TreeDetail; options: Tree[] }> {
    // 1. Fetch Target (Random if no ID)
    let target: any;
    if (targetId) {
      const { data, error } = await supabase.from('trees').select(`${TREE_COLS}, sections:tree_sections(${SECTION_COLS})`).eq('id', targetId).single();
      if (error) throw error;
      target = data;
    } else {
      // Get a random active tree
      const { data: countData } = await supabase.from('trees').select('id', { count: 'exact' }).eq('status', 'published');
      const count = countData?.length || 0;
      if (count < 2) throw new Error("데이터가 부족합니다.");
      
      const randomIndex = Math.floor(Math.random() * count);
      const { data, error } = await supabase.from('trees').select(`${TREE_COLS}, sections:tree_sections(${SECTION_COLS})`).eq('status', 'published').range(randomIndex, randomIndex).single();
      if (error) throw error;
      target = data;
    }

    // 2. Fetch Distractors (2 random names/ids)
    const { data: distractors, error: dError } = await supabase
      .from('trees')
      .select('id, name, scientific_name, status')
      .neq('id', target.id)
      .eq('status', 'published')
      .limit(5); // Get a small pool to shuffle on client
    
    if (dError) throw dError;

    // Map correctly to TreeDetail for the target
    const sectionsMap: TreeDetail['sections'] = {};
    target.sections?.forEach((sec: any) => {
      sectionsMap[sec.section_type as SectionType] = sec as TreeSection;
    });

    const quizTree = { ...target, sections: sectionsMap } as TreeDetail;
    const options = [target as Tree, ...distractors.slice(0, 2) as Tree[]];

    return { quizTree, options };
  },

  // 3. Create or Update Tree Basic Info
  // 3. Create or Update Tree Basic Info
  async saveTree(treeData: Partial<Tree>): Promise<Tree> {
    // Note: Lock check removed as 'is_locked' column does not exist in current schema.
    
    // Switch to UPDATE for existing items to avoid 400 errors on required fields (like 'name') during Upsert validation
    if (treeData.id) {
        const { data, error } = await supabase
          .from('trees')
          .update(treeData)
          .eq('id', treeData.id)
          .select()
          .single();
        
        if (error) throw error;
        return data as Tree;
    } else {
        const { data, error } = await supabase
          .from('trees')
          .upsert(treeData)
          .select()
          .single();

        if (error) throw error;
        return data as Tree;
    }
  },

  // 4. Create or Update Section
  async saveSection(sectionData: Partial<TreeSection>) {
    const { error } = await supabase
      .from('tree_sections')
      .upsert(sectionData, { onConflict: 'tree_id, section_type' });

    if (error) throw error;
  },

  // --- Offline Mode Support ---

  // 1. Save Draft to LocalStorage
  saveOfflineDraft(key: string, data: Partial<TreeDetail> | Record<string, unknown>) {
    if (typeof window === 'undefined') return;
    const drafts = JSON.parse(localStorage.getItem('tree_drafts') || '{}');
    drafts[key] = {
        data,
        updatedAt: new Date().toISOString()
    };
    localStorage.setItem('tree_drafts', JSON.stringify(drafts));
  },

  // 2. Get Draft
  getOfflineDraft(key: string) {
    if (typeof window === 'undefined') return null;
    const drafts = JSON.parse(localStorage.getItem('tree_drafts') || '{}');
    return drafts[key] || null;
  },

  // 3. Sync All Offline Drafts to DB
  async syncOfflineDrafts() {
    if (typeof window === 'undefined') return { synced: 0, errors: 0 };
    
    const drafts = JSON.parse(localStorage.getItem('tree_drafts') || '{}');
    let syncedCount = 0;
    let errorCount = 0;

    for (const [key, draft] of Object.entries(drafts)) {
        try {
            await this.saveTree((draft as any).data);
            delete drafts[key];
            syncedCount++;
        } catch (e) {
            console.error(`Sync failed for ${key}`, e);
            errorCount++;
        }
    }

    localStorage.setItem('tree_drafts', JSON.stringify(drafts));
    return { synced: syncedCount, errors: errorCount };
  },

  // --- Storage ---
  async uploadImage(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop() || 'webp';
    
    // 1. Try with the requested name first
    const safeBaseName = file.name
        .replace(`.${fileExt}`, '')
        .replace(/\s+/g, '_')
        .replace(/[^\wㄱ-ㅎㅏ-ㅣ가-힣.-]/g, '');
        
    const fileName = `${safeBaseName}.${fileExt}`;
    const filePath = `trees/${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('tree-images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('tree-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error: any) {
      // 2. Fallback to a clean technical ID for ANY error (including 400 Bad Request for filenames)
      console.warn("Upload with original name failed, retrying with safe name...", error);
      
      const techPath = `trees/img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const { error: techError } = await supabase.storage
        .from('tree-images')
        .upload(techPath, file, { upsert: true });
      
      if (techError) throw techError;
      
      const { data } = supabase.storage.from('tree-images').getPublicUrl(techPath);
      return data.publicUrl;
    }
  },

  // --- Confusion Groups ---

  // 1. Fetch all confusion groups with member counts
  async getAllConfusionGroups() {
    const { data, error } = await supabase
      .from('confusion_groups')
      .select(`
        *,
        members:confusion_group_members(tree:trees(name))
      `)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    
    return data.map(group => ({
      ...group,
      memberCount: group.members?.length || 0,
      treeNames: group.members?.map((m: any) => m.tree.name) || []
    }));
  },

  // 2. Fetch single group with full details (members + tips)
  async getConfusionGroupDetail(id: string) {
    const { data: group, error: groupError } = await supabase
      .from('confusion_groups')
      .select(`
        *,
        members:confusion_group_members(tree:trees(*)),
        tips:expert_tips(*)
      `)
      .eq('id', id)
      .single();

    if (groupError) throw groupError;

    return {
      ...group,
      trees: group.members?.map((m: any) => ({
        id: m.tree.id,
        name: m.tree.name,
        sciName: m.tree.scientific_name,
        img: m.tree.main_image_url
      })) || [],
      tips: group.tips || []
    };
  },

  // 3. Save (Create or Update) Confusion Group
  async saveConfusionGroup(groupData: any, trees: any[], tips: any[]) {
    // 3.1. Upsert Basic Info
    const { data: group, error: groupError } = await supabase
      .from('confusion_groups')
      .upsert({
        id: groupData.id === 'new' ? undefined : groupData.id,
        title: groupData.title,
        description: groupData.description,
        preview_img: groupData.preview_img,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (groupError) throw groupError;
    const groupId = group.id;

    // 3.2. Sync Members (Delete missing, Insert new)
    // Simple approach: Delete all and re-insert (fine for small groups)
    await supabase.from('confusion_group_members').delete().eq('group_id', groupId);
    if (trees.length > 0) {
      const { error: memberError } = await supabase
        .from('confusion_group_members')
        .insert(trees.map(t => ({ group_id: groupId, tree_id: t.id })));
      if (memberError) throw memberError;
    }

    // 3.3. Sync Tips
    await supabase.from('expert_tips').delete().eq('group_id', groupId);
    if (tips.length > 0) {
      const { error: tipsError } = await supabase
        .from('expert_tips')
        .insert(tips.map((t, idx) => ({
          group_id: groupId,
          title: t.title,
          content: t.content,
          sort_order: idx
        })));
      if (tipsError) throw tipsError;
    }

    return group;
  }
};

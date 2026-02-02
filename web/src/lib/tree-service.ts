import { supabase } from './supabase';
import { Tree, TreeDetail, TreeSection, SectionType, ConfusionGroup, ExpertTip } from '@/types/db';

export const TreeService = {
  // 1. Fetch all trees for admin list
  async getAllTrees() {
    const { data, error } = await supabase
      .from('trees')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as Tree[];
  },

  // 2. Fetch single tree with details
  async getTreeById(id: string): Promise<TreeDetail | null> {
    const { data: tree, error: treeError } = await supabase
      .from('trees')
      .select('*')
      .eq('id', id)
      .single();

    if (treeError) throw treeError;
    if (!tree) return null;

    const { data: sections, error: sectionsError } = await supabase
      .from('tree_sections')
      .select('*')
      .eq('tree_id', id);

    if (sectionsError) throw sectionsError;

    // Transform sections array to object map
    const sectionsMap: TreeDetail['sections'] = {};
    sections?.forEach((sec) => {
      sectionsMap[sec.section_type as SectionType] = sec as TreeSection;
    });

    return { ...tree, sections: sectionsMap };
  },

  // 3. Create or Update Tree Basic Info
  // 3. Create or Update Tree Basic Info
  async saveTree(treeData: Partial<Tree>) {
    // Check for lock before updating
    // We check if an existing record matches the ID or Name
    if (treeData.id || treeData.name) {
       let query = supabase.from('trees').select('id, is_locked, name');
       
       if (treeData.id) query = query.eq('id', treeData.id);
       else if (treeData.name) query = query.eq('name', treeData.name);
       
       const { data: existing } = await query.maybeSingle();

       if (existing && existing.is_locked) {
          // If locked, allow update ONLY if we are explicitly unlocking
          if (treeData.is_locked !== false) {
             throw new Error(`🔒 [${existing.name}]은(는) 잠금 상태입니다. 수정하려면 잠금을 해제하세요.`);
          }
       }
    }

    const { data, error } = await supabase
      .from('trees')
      .upsert(treeData)
      .select()
      .single();

    if (error) throw error;
    return data as Tree;
  },

  // 4. Create or Update Section
  async saveSection(sectionData: Partial<TreeSection>) {
    const { data, error } = await supabase
      .from('tree_sections')
      .upsert(sectionData, { onConflict: 'tree_id, section_type' })
      .select()
      .single();

    if (error) throw error;
    return data as TreeSection;
  },

  // --- Offline Mode Support ---

  // 1. Save Draft to LocalStorage
  saveOfflineDraft(key: string, data: any) {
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
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 10)}-${Date.now()}.${fileExt}`;
    const filePath = `trees/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('tree-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('tree-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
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

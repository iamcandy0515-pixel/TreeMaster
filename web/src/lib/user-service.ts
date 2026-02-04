import { supabase } from './supabase';
import { User, UserProgress } from '@/types/db';

export const UserService = {
  // 1. Get or Create User (Registration logic)
  async getOrCreateUser(phone: string, name: string, email: string): Promise<User> {
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existingUser) {
      // Existing user found - check status
      if (existingUser.status === 'rejected') {
        throw new Error('접근이 거부된 사용자입니다. 관리자에게 문의하세요.');
      }

      // Update login info but keep existing status
      const updates: Partial<User> = { 
        last_login_at: new Date().toISOString(),
        name: name || existingUser.name,
        email: email || existingUser.email
      };
      
      const { data: updatedUser, error: updateError } = await supabase
        .from('users')
        .update(updates)
        .eq('id', existingUser.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      return updatedUser as User;
    } else {
      // Create new user (Defaults to 'pending' as per DB schema)
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          phone,
          name,
          email,
          level: 1,
          points: 0,
          status: 'approved' // [Note] For now auto-approving on registration, or keep 'pending' if Admin review needed
        })
        .select()
        .single();

      if (insertError) throw insertError;
      return newUser as User;
    }
  },

  // 1-1. Login check for returning users (Phone only)
  async login(phone: string): Promise<User> {
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (fetchError) throw fetchError;
    
    if (!user) {
      throw new Error('등록되지 않은 번호입니다. 신규 입장을 이용해주세요.');
    }

    if (user.status !== 'approved') {
      const msg = user.status === 'rejected' 
        ? '접근이 거부된 사용자입니다.' 
        : '승인 대기 중인 사용자입니다. 관리자에게 문의하세요.';
      throw new Error(msg);
    }

    // Update last login
    const { data: updatedUser, error: updateError } = await supabase
      .from('users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) throw updateError;
    return updatedUser as User;
  },

  // 2. Get User Profile
  async getUser(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return null;
    return data as User;
  },

  // 3. Add Points & Level Up Logic (Atomic via RPC)
  async addPoints(userId: string, amount: number) {
    const { data, error } = await supabase
      .rpc('increment_user_points', { 
        user_id_param: userId, 
        amount_param: amount 
      });

    if (error) throw error;
    return data as User;
  },

  // 4. Record Progress (Quiz/Scan)
  async saveProgress(userId: string, treeId: string, type: 'quiz' | 'study', isCorrect: boolean = true) {
     const { data, error } = await supabase
        .from('user_progress')
        .upsert({
            user_id: userId,
            tree_id: treeId,
            is_studied: true, // If quiz passed or scanned, it's studied
            quiz_correct: type === 'quiz' ? isCorrect : undefined,
            studied_at: new Date().toISOString()
        }, { onConflict: 'user_id, tree_id' })
        .select()
        .single();
     
     if (error) throw error;
     return data as UserProgress;
  },

  // 5. Check Progress
  async checkProgress(userId: string, treeId: string): Promise<UserProgress | null> {
    const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('tree_id', treeId)
        .maybeSingle();
    
    if (error) return null;
    return data as UserProgress;
  },

  // 6. Get User Collection (Studied Trees)
  async getUserCollection(userId: string) {
    const { data, error } = await supabase
       .from('user_progress')
       .select(`
           *,
           tree:trees ( id, name, main_image_url )
       `)
       .eq('user_id', userId)
       .eq('is_studied', true)
       .order('studied_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // 7. Admin: Get All Users
  async getAllUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as User[];
  },

  // 8. Admin: Update User Status
  async updateUserStatus(userId: string, status: 'approved' | 'rejected') {
    const { data, error } = await supabase
      .from('users')
      .update({ status })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data as User;
  },

  // 10. Get User Stats (Based on Trees)
  async getUserStats(userId: string) {
    // 1. Get total published trees count
    const { count: totalTrees } = await supabase
      .from('trees')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published');

    // 2. Get user progress records
    const { data: progress, error } = await supabase
      .from('user_progress')
      .select('quiz_correct')
      .eq('user_id', userId);

    if (error) throw error;

    const attempted = progress?.length || 0;
    const correct = progress?.filter(p => p.quiz_correct === true).length || 0;
    const wrong = attempted - correct;

    return {
      total: totalTrees || 0,
      attempted,
      correct,
      wrong
    };
  },

  // 9. Admin: Get Users with Progress Summary
  async getAllUsersWithProgress() {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        progress:user_progress(count)
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;

    return data.map(u => ({
      ...u,
      studiedCount: u.progress?.[0]?.count || 0
    }));
  }
};

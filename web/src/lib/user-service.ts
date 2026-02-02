import { supabase } from './supabase';
import { User, UserProgress } from '@/types/db';

export const UserService = {
  // 1. Get or Create User by Phone
  async getOrCreateUser(phone: string, name: string, email: string): Promise<User> {
    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (existingUser) {
      // Update login time
      const updates: any = { 
        last_login_at: new Date().toISOString(),
        name: name,
        email: email,
        status: 'approved' // Force approve on valid login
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
      // Create new user
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          phone,
          name,
          email,
          level: 1,
          points: 0,
          status: 'approved' // Force approve on valid login
        })
        .select()
        .single();

      if (insertError) throw insertError;
      return newUser as User;
    }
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

  // 3. Add Points & Level Up Logic
  async addPoints(userId: string, amount: number) {
    // Get current points
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");

    const newPoints = user.points + amount;
    // Simple Level logic: Level 1 -> 2 (100pts), Level 2 -> 3 (300pts)...
    // Let's say Level = floor(points / 100) + 1
    const newLevel = Math.floor(newPoints / 100) + 1;

    const { data, error } = await supabase
      .from('users')
      .update({ 
        points: newPoints,
        level: newLevel
      })
      .eq('id', userId)
      .select()
      .single();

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
  }
};

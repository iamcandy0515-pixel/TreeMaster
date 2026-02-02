import { supabase } from './supabase';

export const SettingsService = {
  // 1. Verify Code (Secure)
  async verifyAccessCode(code: string): Promise<boolean> {
    const { data, error } = await supabase
      .rpc('verify_access_code', { input_code: code });
    
    if (error) {
        console.error("Verification failed", error);
        return false;
    }
    return data as boolean;
  },

  // 2. Generic Get Setting
  async getSetting(key: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', key)
      .maybeSingle(); // Use maybeSingle to avoid 406 error if not found
    
    if (error) return null;
    return data?.value || null;
  },

  // 3. Generic Update Setting
  async updateSetting(key: string, value: string): Promise<void> {
    const { error } = await supabase
      .from('app_settings')
      .upsert({ 
          key: key, 
          value: value,
          updated_at: new Date().toISOString()
      });
    
    if (error) throw error;
  },

  // 4. Convenience Methods (Wrappers)
  async getAccessCode(): Promise<string> {
    return (await this.getSetting('access_code')) || "";
  },

  async updateAccessCode(newCode: string): Promise<void> {
    await this.updateSetting('access_code', newCode);
  }
};

import { supabase } from './supabase';

export const SettingsService = {
  // 1. Verify Code (Secure)
  async verifyAccessCode(code: string): Promise<boolean> {
    try {
        // 1. Try RPC first (Secure)
        const { data, error } = await supabase
          .rpc('verify_access_code', { input_code: code });
        
        if (!error) return data as boolean;

        // 2. Fallback to direct query if RPC fails (e.g. function missing in some environments)
        console.warn("RPC failed, falling back to direct query", error);
        const { data: setting, error: queryError } = await supabase
          .from('app_settings')
          .select('value')
          .eq('key', 'access_code')
          .maybeSingle();

        if (queryError) {
          console.error("Direct query also failed:", JSON.stringify(queryError, null, 2));
          return false;
        }

        return setting?.value?.toUpperCase() === code.toUpperCase();
    } catch (err) {
        console.error("Verification system error", err);
        return false;
    }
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

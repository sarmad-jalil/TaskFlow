import { supabase } from '../supabaseClient';

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export type ProfileUpdate = {
  display_name?: string;
  avatar_url?: string;
};

export class ProfileService {
  static getProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      // Profile might not exist yet — create one
      if (error.code === 'PGRST116') {
        const { data: newProfile, error: insertErr } = await supabase
          .from('profiles')
          .insert({ id: user.id, display_name: user.user_metadata?.display_name || null })
          .select()
          .single();
        if (insertErr) return { success: false as const, error: insertErr.message };
        return { success: true as const, data: newProfile as Profile };
      }
      return { success: false as const, error: error.message };
    }
    return { success: true as const, data: data as Profile };
  };

  static updateProfile = async (updates: ProfileUpdate) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Profile };
  };
}

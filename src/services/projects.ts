import { supabase } from '../supabaseClient';

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  created_at: string;
}

export type ProjectInsert = Omit<Project, 'id' | 'user_id' | 'created_at'>;
export type ProjectUpdate = Partial<ProjectInsert>;

export class ProjectService {
  static getAll = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Project[] };
  };

  static getById = async (id: string) => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Project };
  };

  static create = async (project: ProjectInsert) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('projects')
      .insert({ ...project, user_id: user.id })
      .select()
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Project };
  };

  static update = async (id: string, updates: ProjectUpdate) => {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Project };
  };

  static delete = async (id: string) => {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);
    if (error) return { success: false as const, error: error.message };
    return { success: true as const };
  };
}

import { supabase } from '../supabaseClient';

export interface Task {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  created_at: string;
}

export type TaskInsert = Omit<Task, 'id' | 'user_id' | 'created_at'>;
export type TaskUpdate = Partial<Omit<Task, 'id' | 'user_id' | 'created_at'>>;

export class TaskService {
  static getAll = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, projects(name, color)')
      .order('created_at', { ascending: false });
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as (Task & { projects: { name: string; color: string } | null })[] };
  };

  static getByProject = async (projectId: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Task[] };
  };

  static create = async (task: TaskInsert) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: 'Not authenticated' };

    const { data, error } = await supabase
      .from('tasks')
      .insert({ ...task, user_id: user.id })
      .select('*, projects(name, color)')
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Task & { projects: { name: string; color: string } | null } };
  };

  static update = async (id: string, updates: TaskUpdate) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select('*, projects(name, color)')
      .single();
    if (error) return { success: false as const, error: error.message };
    return { success: true as const, data: data as Task & { projects: { name: string; color: string } | null } };
  };

  static updateStatus = async (id: string, status: Task['status']) => {
    return TaskService.update(id, { status });
  };

  static delete = async (id: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    if (error) return { success: false as const, error: error.message };
    return { success: true as const };
  };

  static getStats = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('status');
    if (error) return { success: false as const, error: error.message };
    const tasks = data as { status: string }[];
    return {
      success: true as const,
      data: {
        total: tasks.length,
        todo: tasks.filter(t => t.status === 'todo').length,
        in_progress: tasks.filter(t => t.status === 'in_progress').length,
        done: tasks.filter(t => t.status === 'done').length,
      },
    };
  };
}

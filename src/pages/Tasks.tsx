import { useEffect, useState } from 'react';
import { TaskService, type Task, type TaskInsert } from '../services/tasks';
import { ProjectService, type Project } from '../services/projects';
import CustomSelect from '../components/CustomSelect';
import {
  Plus, Trash2, X, CheckSquare,
  CheckCircle2, Clock, Circle, Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

type TaskWithProject = Task & { projects: { name: string; color: string } | null };

const statusIcons: Record<string, typeof Circle> = {
  todo: Circle,
  in_progress: Clock,
  done: CheckCircle2,
};

const statusLabels: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function Tasks() {
  const [tasks, setTasks] = useState<TaskWithProject[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [form, setForm] = useState<Partial<TaskInsert>>({
    title: '', description: '', status: 'todo', priority: 'medium', project_id: null, due_date: null,
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [tasksRes, projRes] = await Promise.all([
      TaskService.getAll(),
      ProjectService.getAll(),
    ]);
    if (tasksRes.success) setTasks(tasksRes.data);
    if (projRes.success) setProjects(projRes.data);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await TaskService.create({
      title: form.title!,
      description: form.description || null,
      status: (form.status as Task['status']) || 'todo',
      priority: (form.priority as Task['priority']) || 'medium',
      project_id: form.project_id || null,
      due_date: form.due_date || null,
    });
    if (res.success) {
      toast.success('Task created');
      loadData();
      setShowModal(false);
      setForm({ title: '', description: '', status: 'todo', priority: 'medium', project_id: null, due_date: null });
    } else {
      toast.error(res.error);
    }
  };

  const cycleStatus = async (task: TaskWithProject) => {
    const cycle: Task['status'][] = ['todo', 'in_progress', 'done'];
    const next = cycle[(cycle.indexOf(task.status) + 1) % cycle.length];
    const res = await TaskService.updateStatus(task.id, next);
    if (res.success) {
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: next } : t));
    }
  };

  const deleteTask = async (id: string) => {
    const res = await TaskService.delete(id);
    if (res.success) {
      toast.success('Task deleted');
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const filtered = tasks.filter(t => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    return true;
  });

  if (loading) {
    return <div className="loading-screen" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Tasks</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 2 }}>
            {filtered.length} task{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
        marginBottom: 20, flexWrap: 'wrap',
      }}>
        <Filter size={16} style={{ color: 'var(--text-tertiary)' }} />
        <CustomSelect 
          style={{ width: '100%', minWidth: 140, maxWidth: 160, padding: 0 }}
          value={statusFilter} 
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'todo', label: 'To Do' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'done', label: 'Done' }
          ]}
        />
        <CustomSelect 
          style={{ width: '100%', minWidth: 140, maxWidth: 160, padding: 0 }}
          value={priorityFilter} 
          onChange={setPriorityFilter}
          options={[
            { value: 'all', label: 'All Priority' },
            { value: 'high', label: 'High' },
            { value: 'medium', label: 'Medium' },
            { value: 'low', label: 'Low' }
          ]}
        />
        {(statusFilter !== 'all' || priorityFilter !== 'all') && (
          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}
            onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); }}>
            Clear Filters
          </button>
        )}
      </div>

      {/* Task List */}
      {filtered.length === 0 ? (
        <div className="glass-card empty-state" style={{ padding: '60px 20px' }}>
          <CheckSquare size={48} />
          <p style={{ marginTop: 12 }}>
            {tasks.length === 0 ? 'No tasks yet. Create your first task!' : 'No tasks match the current filters.'}
          </p>
          {tasks.length === 0 && (
            <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>
              <Plus size={18} /> Create Task
            </button>
          )}
        </div>
      ) : (
        <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((task) => {
            const StatusIcon = statusIcons[task.status];
            return (
              <div key={task.id} className="glass-card" style={{
                padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14,
              }}>
                <button
                  onClick={() => cycleStatus(task)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: task.status === 'done' ? 'var(--color-success)' :
                      task.status === 'in_progress' ? 'var(--color-info)' : 'var(--text-tertiary)',
                    padding: 0, flexShrink: 0,
                  }}
                  title={`Status: ${statusLabels[task.status]} (click to cycle)`}
                >
                  <StatusIcon size={20} />
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '0.9rem', fontWeight: 500,
                    textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    color: task.status === 'done' ? 'var(--text-tertiary)' : 'var(--text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {task.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    {task.projects && (
                      <span style={{
                        fontSize: '0.7rem', padding: '2px 8px',
                        background: `${task.projects.color}20`, color: task.projects.color,
                        borderRadius: 9999, fontWeight: 600,
                      }}>
                        {task.projects.name}
                      </span>
                    )}
                    {task.description && (
                      <span style={{
                        fontSize: '0.7rem', color: 'var(--text-tertiary)',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        maxWidth: 200,
                      }}>
                        {task.description}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span className={`badge badge-${task.status}`}>{statusLabels[task.status]}</span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <button className="btn-icon" onClick={() => deleteTask(task.id)}
                    style={{ color: 'var(--color-danger)' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>New Task</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="input-label">Title</label>
                <input className="input-field" placeholder="What needs to be done?"
                  value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required autoFocus />
              </div>
              <div className="form-group">
                <label className="input-label">Description</label>
                <textarea className="input-field" placeholder="Add more details..."
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="input-label">Project</label>
                <CustomSelect
                  value={form.project_id || ''}
                  onChange={(val) => setForm({ ...form, project_id: val || null })}
                  options={[
                    { value: '', label: 'No Project' },
                    ...projects.map(p => ({ value: p.id, label: p.name }))
                  ]}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="input-label">Priority</label>
                  <CustomSelect
                    value={form.priority || 'medium'}
                    onChange={(val) => setForm({ ...form, priority: val as Task['priority'] })}
                    options={[
                      { value: 'low', label: 'Low' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'high', label: 'High' }
                    ]}
                  />
                </div>
                <div className="form-group">
                  <label className="input-label">Due Date</label>
                  <input type="date" className="input-field"
                    value={form.due_date || ''}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value || null })} />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

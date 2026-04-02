import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ProjectService, type Project } from '../services/projects';
import { TaskService, type Task, type TaskInsert } from '../services/tasks';
import CustomSelect from '../components/CustomSelect';
import { ArrowLeft, Plus, Trash2, X, CheckCircle2, Clock, Circle } from 'lucide-react';
import toast from 'react-hot-toast';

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

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<TaskInsert>>({
    title: '', description: '', status: 'todo', priority: 'medium',
  });

  useEffect(() => { if (id) loadData(); }, [id]);

  const loadData = async () => {
    const [projRes, tasksRes] = await Promise.all([
      ProjectService.getById(id!),
      TaskService.getByProject(id!),
    ]);
    if (projRes.success) setProject(projRes.data);
    if (tasksRes.success) setTasks(tasksRes.data);
    setLoading(false);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await TaskService.create({
      title: form.title!,
      description: form.description || null,
      status: (form.status as Task['status']) || 'todo',
      priority: (form.priority as Task['priority']) || 'medium',
      project_id: id!,
      due_date: null,
    });
    if (res.success) {
      toast.success('Task created');
      loadData();
      setShowModal(false);
      setForm({ title: '', description: '', status: 'todo', priority: 'medium' });
    } else {
      toast.error(res.error);
    }
  };

  const cycleStatus = async (task: Task) => {
    const cycle: Task['status'][] = ['todo', 'in_progress', 'done'];
    const next = cycle[(cycle.indexOf(task.status) + 1) % cycle.length];
    const res = await TaskService.updateStatus(task.id, next);
    if (res.success) {
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: next } : t));
    }
  };

  const deleteTask = async (taskId: string) => {
    const res = await TaskService.delete(taskId);
    if (res.success) {
      toast.success('Task deleted');
      setTasks(tasks.filter(t => t.id !== taskId));
    }
  };

  if (loading) {
    return <div className="loading-screen" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  if (!project) {
    return (
      <div className="empty-state" style={{ minHeight: '60vh' }}>
        <p>Project not found.</p>
        <Link to="/projects" className="btn-secondary" style={{ marginTop: 12 }}>
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </div>
    );
  }

  const grouped = {
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done'),
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Link to="/projects" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          color: 'var(--text-secondary)', fontSize: '0.8rem', textDecoration: 'none',
          marginBottom: 12,
        }}>
          <ArrowLeft size={14} /> Back to Projects
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{ width: 14, height: 14, borderRadius: 4, background: project.color, flexShrink: 0 }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{project.name}</h1>
        </div>
        {project.description && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
            {project.description}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>
          {tasks.length} task{tasks.length !== 1 ? 's' : ''}
        </p>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Task
        </button>
      </div>

      {/* Task columns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16,
      }}>
        {(['todo', 'in_progress', 'done'] as const).map((status) => {
          const Icon = statusIcons[status];
          return (
            <div key={status} className="glass-card" style={{ padding: 16 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
                fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.05em', color: 'var(--text-secondary)',
              }}>
                <Icon size={15} />
                {statusLabels[status]}
                <span style={{
                  marginLeft: 'auto', background: 'var(--glass-bg)', padding: '2px 8px',
                  borderRadius: 9999, fontSize: '0.7rem',
                }}>
                  {grouped[status].length}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {grouped[status].length === 0 ? (
                  <p style={{
                    fontSize: '0.75rem', color: 'var(--text-tertiary)',
                    textAlign: 'center', padding: '20px 0',
                  }}>No tasks</p>
                ) : (
                  grouped[status].map((task) => (
                    <div key={task.id} style={{
                      padding: '12px 14px', background: 'var(--glass-bg)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-sm)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                        <button
                          onClick={() => cycleStatus(task)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: task.status === 'done' ? 'var(--color-success)' : 'var(--text-tertiary)',
                            padding: 0, marginTop: 2, flexShrink: 0,
                          }}
                          title="Cycle status"
                        >
                          <Icon size={16} />
                        </button>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: '0.85rem', fontWeight: 500,
                            textDecoration: task.status === 'done' ? 'line-through' : 'none',
                            color: task.status === 'done' ? 'var(--text-tertiary)' : 'var(--text-primary)',
                          }}>
                            {task.title}
                          </div>
                          {task.description && (
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-tertiary)', marginTop: 4 }}>
                              {task.description}
                            </div>
                          )}
                        </div>
                        <button className="btn-icon" onClick={() => deleteTask(task.id)}
                          style={{ color: 'var(--color-danger)', width: 28, height: 28 }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Add Task</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="input-label">Title</label>
                <input className="input-field" placeholder="Task title"
                  value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required autoFocus />
              </div>
              <div className="form-group">
                <label className="input-label">Description</label>
                <textarea className="input-field" placeholder="Optional description"
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="input-label">Status</label>
                  <CustomSelect
                    value={form.status || 'todo'}
                    onChange={(val) => setForm({ ...form, status: val as Task['status'] })}
                    options={[
                      { value: 'todo', label: 'To Do' },
                      { value: 'in_progress', label: 'In Progress' },
                      { value: 'done', label: 'Done' }
                    ]}
                  />
                </div>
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

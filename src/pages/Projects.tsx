import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ProjectService, type Project, type ProjectInsert } from '../services/projects';
import { TaskService } from '../services/tasks';
import { Plus, Trash2, Edit3, FolderKanban, X } from 'lucide-react';
import toast from 'react-hot-toast';

const PROJECT_COLORS = ['#6366f1', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#ef4444', '#14b8a6'];

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectInsert>({ name: '', description: '', color: '#6366f1' });

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    const res = await ProjectService.getAll();
    if (res.success) {
      setProjects(res.data);
      // Load task counts for each project
      const counts: Record<string, number> = {};
      await Promise.all(res.data.map(async (p) => {
        const tasksRes = await TaskService.getByProject(p.id);
        counts[p.id] = tasksRes.success ? tasksRes.data.length : 0;
      }));
      setTaskCounts(counts);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditProject(null);
    setForm({ name: '', description: '', color: '#6366f1' });
    setShowModal(true);
  };

  const openEdit = (p: Project) => {
    setEditProject(p);
    setForm({ name: p.name, description: p.description || '', color: p.color });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editProject) {
      const res = await ProjectService.update(editProject.id, form);
      if (res.success) {
        toast.success('Project updated');
        loadProjects();
      } else {
        toast.error(res.error);
      }
    } else {
      const res = await ProjectService.create(form);
      if (res.success) {
        toast.success('Project created');
        loadProjects();
      } else {
        toast.error(res.error);
      }
    }
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    const res = await ProjectService.delete(id);
    if (res.success) {
      toast.success('Project deleted');
      loadProjects();
    } else {
      toast.error(res.error);
    }
  };

  if (loading) {
    return <div className="loading-screen" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Projects</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 2 }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={18} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass-card empty-state" style={{ padding: '60px 20px' }}>
          <FolderKanban size={48} />
          <p style={{ marginTop: 12 }}>No projects yet. Create your first project to get started!</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={openCreate}>
            <Plus size={18} /> Create Project
          </button>
        </div>
      ) : (
        <div className="stagger-children" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
        }}>
          {projects.map((project) => (
            <div key={project.id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 4, background: project.color }} />
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <Link to={`/projects/${project.id}`} style={{ textDecoration: 'none', flex: 1 }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
                      {project.name}
                    </h3>
                    {project.description && (
                      <p style={{
                        fontSize: '0.8rem', color: 'var(--text-secondary)',
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                        overflow: 'hidden', lineHeight: 1.5,
                      }}>
                        {project.description}
                      </p>
                    )}
                  </Link>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button className="btn-icon" onClick={() => openEdit(project)} title="Edit">
                      <Edit3 size={15} />
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(project.id)} title="Delete"
                      style={{ color: 'var(--color-danger)' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8, marginTop: 16,
                  fontSize: '0.75rem', color: 'var(--text-tertiary)',
                }}>
                  <span style={{
                    padding: '3px 10px', background: `${project.color}20`,
                    color: project.color, borderRadius: 9999, fontWeight: 600,
                  }}>
                    {taskCounts[project.id] || 0} task{(taskCounts[project.id] || 0) !== 1 ? 's' : ''}
                  </span>
                  <span>
                    {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>
                {editProject ? 'Edit Project' : 'New Project'}
              </h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="input-label">Project Name</label>
                <input
                  className="input-field"
                  placeholder="My Awesome Project"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="input-label">Description</label>
                <textarea
                  className="input-field"
                  placeholder="What's this project about?"
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="input-label">Color</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PROJECT_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                      style={{
                        width: 32, height: 32, borderRadius: '50%', background: c, border: 'none',
                        cursor: 'pointer', outline: form.color === c ? `2px solid ${c}` : 'none',
                        outlineOffset: 3, transition: 'outline 0.15s ease',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

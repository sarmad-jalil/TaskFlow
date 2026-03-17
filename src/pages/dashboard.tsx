import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { ProjectService } from '../services/projects';
import { TaskService, type Task } from '../services/tasks';
import {
  FolderKanban,
  CheckSquare,
  Clock,
  CheckCircle2,
  Plus,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface Stats {
  totalProjects: number;
  totalTasks: number;
  inProgress: number;
  done: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalProjects: 0, totalTasks: 0, inProgress: 0, done: 0 });
  const [recentTasks, setRecentTasks] = useState<(Task & { projects: { name: string; color: string } | null })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [projectsRes, taskStatsRes, tasksRes] = await Promise.all([
      ProjectService.getAll(),
      TaskService.getStats(),
      TaskService.getAll(),
    ]);

    setStats({
      totalProjects: projectsRes.success ? projectsRes.data.length : 0,
      totalTasks: taskStatsRes.success ? taskStatsRes.data.total : 0,
      inProgress: taskStatsRes.success ? taskStatsRes.data.in_progress : 0,
      done: taskStatsRes.success ? taskStatsRes.data.done : 0,
    });

    if (tasksRes.success) {
      setRecentTasks(tasksRes.data.slice(0, 5));
    }
    setLoading(false);
  };

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';

  const statCards = [
    { label: 'Total Projects', value: stats.totalProjects, icon: FolderKanban, color: '#6366f1' },
    { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: '#3b82f6' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, color: '#f59e0b' },
    { label: 'Completed', value: stats.done, icon: CheckCircle2, color: '#22c55e' },
  ];

  if (loading) {
    return (
      <div className="loading-screen" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {displayName} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Here's what's happening with your projects today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stagger-children" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
        marginBottom: 32,
      }}>
        {statCards.map((card) => (
          <div key={card.label} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {card.label}
              </span>
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                background: `${card.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 20,
      }}>
        {/* Recent Tasks */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Tasks</h2>
            <Link to="/tasks" style={{
              color: 'var(--accent-primary-hover)', fontSize: '0.8rem', fontWeight: 600,
              textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4,
            }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <CheckSquare size={36} />
              <p>No tasks yet. Create your first task to get started!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentTasks.map((task) => (
                <div key={task.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)', background: 'var(--glass-bg)',
                  border: '1px solid var(--border-default)',
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: task.status === 'done' ? 'var(--color-success)' :
                      task.status === 'in_progress' ? 'var(--color-info)' : 'var(--text-tertiary)',
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.85rem', fontWeight: 500,
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                      color: task.status === 'done' ? 'var(--text-tertiary)' : 'var(--text-primary)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {task.title}
                    </div>
                    {task.projects && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
                        {task.projects.name}
                      </div>
                    )}
                  </div>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link to="/projects" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.08)',
                border: '1px solid rgba(99, 102, 241, 0.15)', cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(99, 102, 241, 0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(99, 102, 241, 0.08)'; }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-primary)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Plus size={20} color="white" />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>New Project</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Create a new project workspace</div>
                </div>
              </div>
            </Link>

            <Link to="/tasks" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                borderRadius: 'var(--radius-sm)', background: 'rgba(59, 130, 246, 0.08)',
                border: '1px solid rgba(59, 130, 246, 0.15)', cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(59, 130, 246, 0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)'; }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-info)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <CheckSquare size={20} color="white" />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Add Task</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Add a new task to your list</div>
                </div>
              </div>
            </Link>

            <Link to="/profile" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                borderRadius: 'var(--radius-sm)', background: 'rgba(139, 92, 246, 0.08)',
                border: '1px solid rgba(139, 92, 246, 0.15)', cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(139, 92, 246, 0.08)'; }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-secondary)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <TrendingUp size={20} color="white" />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>View Profile</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Manage your account settings</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

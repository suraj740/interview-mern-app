import React, { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderDot,
  ArrowRight,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Stats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
}

interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  _count?: {
    tasks: number;
  };
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({ total: 0, todo: 0, inProgress: 0, done: 0 });
  const [projects, setProjects] = useState<Project[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [tasksRes, projectsRes] = await Promise.all([
          api.get('/tasks?limit=100'),
          api.get('/projects'),
        ]);

        const allTasks = tasksRes.data.data.tasks;
        const total = tasksRes.data.total;
        const todo = allTasks.filter((t: any) => t.status === 'TODO').length;
        const inProgress = allTasks.filter((t: any) => t.status === 'IN_PROGRESS').length;
        const done = allTasks.filter((t: any) => t.status === 'DONE').length;

        setStats({ total, todo, inProgress, done });
        setProjects(projectsRes.data.data.projects);

        // Seed some mock/live activity feeds
        setActivity([
          { id: 1, type: 'create', message: 'Project Alpha wireframes completed', time: '10 mins ago' },
          { id: 2, type: 'update', message: 'Task "Prisma Indexes" status marked as DONE', time: '45 mins ago' },
          { id: 3, type: 'assign', message: 'Task "Tailwind Integration" assigned to John Doe', time: '2 hours ago' },
        ]);
      } catch (error) {
        console.error('Error fetching dashboard stats', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5"></div>
        <div className="grid gap-6 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/5"></div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Tasks', value: stats.total, icon: ListTodo, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { label: 'Pending (To Do)', value: stats.todo, icon: Clock, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { label: 'In Progress', value: stats.inProgress, icon: AlertCircle, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { label: 'Completed', value: stats.done, icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Workspace Dashboard</h1>
        <p className="text-sm text-gray-400">High-fidelity metrics compiled for real-time tracking.</p>
      </div>

      {/* Grid Analytics Metrics Cards */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`glass-panel flex items-center justify-between p-6 rounded-2xl border ${c.color.split(' ')[2]}`}>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{c.label}</p>
                <h3 className="text-3xl font-extrabold text-white">{c.value}</h3>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color.split(' ')[1]}`}>
                <Icon className={`h-6 w-6 ${c.color.split(' ')[0]}`} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Grid Widgets */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Active Projects List */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <FolderDot className="h-5 w-5 text-purple-400" />
              <span>Active Projects</span>
            </h3>
            <span className="text-xs text-gray-500">{projects.length} Total</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <div key={p.id} className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col justify-between h-40">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="rounded-lg bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 text-xs font-bold text-purple-300">
                      {p.key}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white truncate">{p.name}</h4>
                  <p className="text-xs text-gray-400 line-clamp-2 mt-1">{p.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                  <span className="text-xs text-gray-500">{p._count?.tasks || 0} Tasks active</span>
                  <Link to="/tasks" className="text-xs text-purple-400 hover:text-purple-300 flex items-center space-x-1 font-semibold">
                    <span>Explore</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Activity Feed */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-pink-400" />
            <span>Activity Feed</span>
          </h3>

          <div className="glass-panel rounded-2xl p-6 space-y-5">
            {activity.map((act) => (
              <div key={act.id} className="flex space-x-3 text-xs">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full gradient-bg shadow-[0_0_8px_rgba(139,92,246,0.8)]"></div>
                  <div className="w-0.5 flex-1 bg-white/5 my-1"></div>
                </div>
                <div className="space-y-1">
                  <p className="text-gray-200 leading-relaxed">{act.message}</p>
                  <span className="text-[10px] text-gray-500">{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

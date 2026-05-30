import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';
import {
  Plus,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Calendar,
  User as UserIcon,
  Tag,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Zod schemas for forms
const taskFormSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().optional().or(z.literal('')),
  projectId: z.string().min(1, 'Project is required'),
  assigneeId: z.string().optional().or(z.literal('')),
});

type TaskFormInput = z.infer<typeof taskFormSchema>;

export const TasksBoard: React.FC = () => {
  const queryClient = useQueryClient();

  // Filters & State Management
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const limit = 6;

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Form Hooks
  const createForm = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { status: 'TODO', priority: 'MEDIUM', title: '', description: '', projectId: '', assigneeId: '' },
  });

  const editForm = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
  });

  // Query Tasks using TanStack Query
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['tasks', { search, status, priority, projectId, assigneeId, sortBy, sortOrder, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);
      if (projectId) params.append('projectId', projectId);
      if (assigneeId) params.append('assigneeId', assigneeId);
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const res = await api.get(`/tasks?${params.toString()}`);
      return res.data;
    },
  });

  // Query Projects & Users for forms selections
  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data.data.projects;
    },
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data.data.users;
    },
  });

  // Mutations
  const createTaskMutation = useMutation({
    mutationFn: async (task: TaskFormInput) => {
      const formatted = { ...task, assigneeId: task.assigneeId || null, dueDate: task.dueDate || null };
      return api.post('/tasks', formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setIsCreateOpen(false);
      createForm.reset();
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, task }: { id: string; task: TaskFormInput }) => {
      const formatted = { ...task, assigneeId: task.assigneeId || null, dueDate: task.dueDate || null };
      return api.patch(`/tasks/${id}`, formatted);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setEditingTask(null);
      editForm.reset();
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setDeletingTaskId(null);
    },
  });

  // Load editing task data into edit form
  useEffect(() => {
    if (editingTask) {
      editForm.reset({
        title: editingTask.title,
        description: editingTask.description || '',
        status: editingTask.status,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate ? new Date(editingTask.dueDate).toISOString().split('T')[0] : '',
        projectId: editingTask.projectId,
        assigneeId: editingTask.assigneeId || '',
      });
    }
  }, [editingTask, editForm]);

  const handleCreateSubmit = (data: TaskFormInput) => {
    createTaskMutation.mutate(data);
  };

  const handleEditSubmit = (data: TaskFormInput) => {
    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask.id, task: data });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Tasks Board</h1>
          <p className="text-sm text-gray-400">Complete, scalable CRUD system using server-state fetching.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="gradient-bg flex items-center space-x-2 rounded-xl py-3 px-5 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(139,92,246,0.3)] transition-all active:scale-98"
        >
          <Plus className="h-5 w-5" />
          <span>New Task</span>
        </button>
      </div>

      {/* Advanced Filters */}
      <section className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
        <div className="grid gap-4 md:grid-cols-5">
          {/* Search bar */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search title, description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input w-full rounded-xl pl-10 pr-4 py-3 text-sm placeholder:text-gray-500"
            />
          </div>

          {/* Filter Status */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-3 text-sm text-gray-300"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Completed</option>
          </select>

          {/* Filter Priority */}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-3 text-sm text-gray-300"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          {/* Filter Project */}
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="glass-input w-full rounded-xl px-4 py-3 text-sm text-gray-300"
          >
            <option value="">All Projects</option>
            {projectsData?.map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex flex-wrap items-center justify-between border-t border-white/5 pt-4 text-xs text-gray-400">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="font-semibold">Sort by:</span>
            <button
              onClick={() => { setSortBy('dueDate'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              className={`hover:text-white px-2 py-0.5 rounded ${sortBy === 'dueDate' ? 'bg-purple-500/20 text-purple-300' : ''}`}
            >
              Due Date {sortBy === 'dueDate' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button
              onClick={() => { setSortBy('priority'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              className={`hover:text-white px-2 py-0.5 rounded ${sortBy === 'priority' ? 'bg-purple-500/20 text-purple-300' : ''}`}
            >
              Priority {sortBy === 'priority' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button
              onClick={() => { setSortBy('createdAt'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
              className={`hover:text-white px-2 py-0.5 rounded ${sortBy === 'createdAt' ? 'bg-purple-500/20 text-purple-300' : ''}`}
            >
              Created Date {sortBy === 'createdAt' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
          </div>
        </div>
      </section>

      {/* Loading & Errors states */}
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-white/5"></div>
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-6 flex items-center space-x-3 text-red-300">
          <AlertTriangle className="h-6 w-6 text-red-400" />
          <div>
            <h4 className="font-bold">Failed to load tasks</h4>
            <p className="text-xs">{error?.message || 'An error occurred during fetch.'}</p>
          </div>
        </div>
      )}

      {/* Grid List View */}
      {data && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.tasks.map((task: any) => (
              <div key={task.id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between border border-white/5 h-64">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                      task.status === 'DONE' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' :
                      task.status === 'IN_PROGRESS' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' :
                      'bg-blue-500/10 text-blue-300 border-blue-500/20'
                    }`}>
                      {task.status}
                    </span>
                    <span className={`text-[10px] font-bold ${
                      task.priority === 'HIGH' ? 'text-pink-400' :
                      task.priority === 'MEDIUM' ? 'text-amber-400' : 'text-gray-400'
                    }`}>
                      {task.priority} Priority
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white truncate">{task.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">{task.description || 'No description provided.'}</p>
                </div>

                <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center space-x-1.5 truncate">
                    <UserIcon className="h-4 w-4 text-purple-400 shrink-0" />
                    <span className="truncate">{task.assignee?.name || 'Unassigned'}</span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => setEditingTask(task)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-purple-300 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeletingTaskId(task.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {data.data.tasks.length === 0 && (
            <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
              <FolderOpen className="h-12 w-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-1">No tasks found</h3>
              <p className="text-sm text-gray-400">Try modifying your filter parameters or create a new task.</p>
            </div>
          )}

          {/* Pagination Controls */}
          {data.pages > 1 && (
            <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-6">
              <span className="text-xs text-gray-400">Page {data.page} of {data.pages}</span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === data.pages}
                  className="rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE TASK MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-8 border border-white/5 bg-[#0e0c1a]">
            <h3 className="text-xl font-bold text-white mb-6">Create New Task</h3>

            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Task Title</label>
                <input
                  type="text"
                  {...createForm.register('title')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm"
                  placeholder="e.g. Implement Fastify cache"
                />
                {createForm.formState.errors.title && (
                  <p className="mt-1 text-xs text-red-400">{createForm.formState.errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Description</label>
                <textarea
                  {...createForm.register('description')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm h-20"
                  placeholder="Details of the task..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Status</label>
                  <select {...createForm.register('status')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Priority</label>
                  <select {...createForm.register('priority')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Project ID</label>
                  <select {...createForm.register('projectId')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="">Select Project</option>
                    {projectsData?.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  {createForm.formState.errors.projectId && (
                    <p className="mt-1 text-xs text-red-400">{createForm.formState.errors.projectId.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Assignee</label>
                  <select {...createForm.register('assigneeId')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="">Unassigned</option>
                    {usersData?.map((u: any) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Due Date</label>
                <input
                  type="date"
                  {...createForm.register('dueDate')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 border-t border-white/5 pt-6 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl border border-white/5 px-4 py-2.5 text-sm font-semibold hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTaskMutation.isPending}
                  className="gradient-bg rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-50"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-8 border border-white/5 bg-[#0e0c1a]">
            <h3 className="text-xl font-bold text-white mb-6">Modify Task Parameters</h3>

            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Task Title</label>
                <input
                  type="text"
                  {...editForm.register('title')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Description</label>
                <textarea
                  {...editForm.register('description')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Status</label>
                  <select {...editForm.register('status')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Priority</label>
                  <select {...editForm.register('priority')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Project ID</label>
                  <select {...editForm.register('projectId')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    {projectsData?.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Assignee</label>
                  <select {...editForm.register('assigneeId')} className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300">
                    <option value="">Unassigned</option>
                    {usersData?.map((u: any) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1.5">Due Date</label>
                <input
                  type="date"
                  {...editForm.register('dueDate')}
                  className="glass-input w-full rounded-xl px-4 py-2 text-sm text-gray-300"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 border-t border-white/5 pt-6 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="rounded-xl border border-white/5 px-4 py-2.5 text-sm font-semibold hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateTaskMutation.isPending}
                  className="gradient-bg rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-50"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTaskId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="glass-panel w-full max-w-sm rounded-2xl p-6 border border-white/5 bg-[#0e0c1a]">
            <h3 className="text-lg font-bold text-white mb-2">Delete Task</h3>
            <p className="text-sm text-gray-400 mb-6">Are you sure you want to delete this task? This action supports soft delete.</p>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setDeletingTaskId(null)}
                className="rounded-xl border border-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteTaskMutation.mutate(deletingTaskId)}
                disabled={deleteTaskMutation.isPending}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-red-700 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

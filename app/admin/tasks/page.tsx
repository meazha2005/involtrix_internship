'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Edit2, X, CheckCircle, XCircle, Clock, FileArchive, Info, Search, Filter } from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { type TaskStatus } from '@/lib/types';
import { BRAND } from '@/lib/brand';

export interface TaskSubmission {
  id: string;
  studentName: string;
  studentEmail: string;
  domain: string;
  taskTitle: string;
  status: TaskStatus;
  filePath: string;
  rejectionReason?: string;
  submittedAt: string;
}

interface DomainItem {
  id: string;
  name: string;
  required_tasks?: number;
}
interface TaskItem {
  id: string;
  domain_id: string;
  title: string;
  description: string;
  domain_name: string;
}

function AddTaskModal({
  domain,
  onClose,
  onAdd,
}: {
  domain: DomainItem;
  onClose: () => void;
  onAdd: (t: TaskItem) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    try {
      const response = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain_id: domain.id, title, description }),
      });
      if (response.ok) {
        const data = await response.json();
        onAdd({ ...data.task, domain_name: domain.name });
        onClose();
      } else {
        alert('Failed to add task');
      }
    } catch (err) {
      console.error(err);
      alert('Error adding task');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h3
            className="font-bold text-[#031430]"
            style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem' }}
          >
            Add Task — {domain.name}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X size={18} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-[#0F2547] mb-1.5">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design a 2-Layer Sensor PCB"
              required
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F2547] mb-1.5">
              Task Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the task requirements in detail..."
              rows={5}
              required
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-lg text-white text-sm font-semibold hover:opacity-90"
              style={{
                background: BRAND.gradient,
                fontFamily: 'var(--font-heading)',
                fontSize: '0.8rem',
                letterSpacing: '0.04em',
              }}
            >
              Add Task
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function EditTaskModal({
  task,
  onClose,
  onEdit,
}: {
  task: TaskItem;
  onClose: () => void;
  onEdit: (t: TaskItem) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    try {
      const response = await fetch(`/api/admin/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      });
      if (response.ok) {
        onEdit({ ...task, title, description });
        onClose();
      } else {
        alert('Failed to update task');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating task');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h3
            className="font-bold text-[#031430]"
            style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem' }}
          >
            Edit Task — {task.domain_name}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X size={18} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-[#0F2547] mb-1.5">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F2547] mb-1.5">
              Task Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              required
              className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-lg text-white text-sm font-semibold hover:opacity-90"
              style={{
                background: BRAND.gradient,
                fontFamily: 'var(--font-heading)',
                fontSize: '0.8rem',
                letterSpacing: '0.04em',
              }}
            >
              Save Changes
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function RejectModal({
  submission,
  onClose,
  onReject,
}: {
  submission: TaskSubmission;
  onClose: () => void;
  onReject: (id: string, reason: string) => void;
}) {
  const [reason, setReason] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h3
            className="font-bold text-[#031430]"
            style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem' }}
          >
            Reject Submission
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X size={18} className="text-slate-500" />
          </button>
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Rejecting <strong>{submission.studentName}</strong>&apos;s submission for{' '}
          <strong>{submission.taskTitle}</strong>.
        </p>
        <div className="mb-4">
          <label className="block text-sm font-medium text-[#0F2547] mb-1.5">
            Rejection Reason
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain what needs to be fixed..."
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 resize-none"
          />
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onReject(submission.id, reason);
              onClose();
            }}
            disabled={!reason.trim()}
            className="flex-1 py-3 rounded-lg text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            style={{ background: '#EF4444' }}
          >
            Reject
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminTasks() {
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [activeTab, setActiveTab] = useState<DomainItem | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState<TaskItem | null>(null);
  const [rejectModal, setRejectModal] = useState<TaskSubmission | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/domains').then((r) => r.json()),
      fetch('/api/admin/tasks').then((r) => r.json()),
      fetch('/api/admin/submissions').then((r) => r.json()),
    ])
      .then(([domainsData, tasksData, submissionsData]) => {
        if (domainsData.domains) {
          setDomains(domainsData.domains);
          if (domainsData.domains.length > 0) setActiveTab(domainsData.domains[0]);
        }
        if (tasksData.tasks) setTasks(tasksData.tasks);
        if (submissionsData.submissions) setSubmissions(submissionsData.submissions);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const domainTasks = tasks.filter((t) => activeTab && String(t.domain_id) === String(activeTab.id));
  const domainSubmissions = submissions.filter((s) => {
    if (activeTab && s.domain !== activeTab.name) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!s.studentName.toLowerCase().includes(q) && !s.taskTitle.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const deleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await fetch(`/api/admin/tasks/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      } else {
        alert('Failed to delete task');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting task');
    }
  };

  const acceptSubmission = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/submissions/${id}/accept`, { method: 'POST' });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) =>
            String(s.id) === String(id) ? { ...s, status: 'accepted' as TaskStatus } : s
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const rejectSubmission = async (id: string, reason: string) => {
    try {
      const res = await fetch(`/api/admin/submissions/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) =>
            String(s.id) === String(id)
              ? { ...s, status: 'rejected' as TaskStatus, rejectionReason: reason }
              : s
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div
            className="w-8 h-8 border-2 border-slate-200 rounded-full animate-spin"
            style={{ borderTopColor: BRAND.primary }}
          />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-6">
            <h1
              className="text-2xl font-bold text-[#031430]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Task Assignment
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Manage tasks per domain and review student submissions.
            </p>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-sky-50 border border-sky-100 mb-6">
            <Info size={16} style={{ color: BRAND.primary }} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#0F2547]">
              <strong>Auto-assignment:</strong>{' '}
              {activeTab ? (
                <>
                  When a student registers in <strong>{activeTab.name}</strong>,{' '}
                  <strong>{activeTab.required_tasks || 2}</strong> random{' '}
                  {(activeTab.required_tasks || 2) === 1 ? 'task is' : 'tasks are'} automatically
                  assigned and must be completed to unlock the certificate. (Editable per domain in
                  Domains.)
                </>
              ) : (
                <>
                  When a student registers, the configured number of random tasks for their selected
                  domain are automatically assigned to them.
                </>
              )}
            </p>
          </div>

          {/* Domain Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {domains.map((d) => (
              <button
                key={d.id}
                onClick={() => setActiveTab(d)}
                className="px-3 py-2 md:px-4 md:py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-all"
                style={
                  activeTab?.id === d.id
                    ? {
                        background: BRAND.gradient,
                        color: '#fff',
                        fontFamily: 'var(--font-heading)',
                        letterSpacing: '0.03em',
                      }
                    : { background: '#fff', color: '#475569', border: '1px solid #dbe6f5' }
                }
              >
                {d.name}
              </button>
            ))}
            {domains.length === 0 && (
              <p className="text-sm text-slate-400">
                Add a domain in the Domains page first to create tasks.
              </p>
            )}
          </div>

          {/* Task List */}
          <div className="bg-white rounded-xl shadow-sm border border-[#E2EAF5] mb-6">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2
                className="font-bold text-[#031430] text-sm"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Tasks ({domainTasks.length})
              </h2>
              {activeTab && (
                <button
                  onClick={() => setAddModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold hover:opacity-90"
                  style={{
                    background: BRAND.gradient,
                    fontFamily: 'var(--font-heading)',
                    letterSpacing: '0.04em',
                  }}
                >
                  <Plus size={14} />
                  Add Task
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {domainTasks.map((task) => (
                <div
                  key={task.id}
                  className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-[#F7FAFF]/60 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-[#031430] text-sm mb-1">{task.title}</p>
                    <p className="text-xs text-slate-400 whitespace-pre-wrap">{task.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditModal(task)}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors flex-shrink-0"
                      title="Edit Task"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition-colors flex-shrink-0"
                      title="Delete Task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
              {domainTasks.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm">
                  No tasks yet for this domain. Add your first task.
                </div>
              )}
            </div>
          </div>

          {/* Submissions */}
          <div className="bg-white rounded-xl shadow-sm border border-[#E2EAF5] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2
                className="font-bold text-[#031430] text-sm"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Submissions ({domainSubmissions.length})
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search name or task..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25"
                  />
                </div>
                <div className="relative">
                  <Filter
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 appearance-none bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="submitted">Pending Review</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#F7FAFF]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Task
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      File
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {domainSubmissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[#F7FAFF]/60 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-[#031430]">
                        {sub.studentName}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600 max-w-[180px] truncate">
                        {sub.taskTitle}
                      </td>
                      <td className="px-5 py-4">
                        <a
                          href={sub.filePath.startsWith('http') ? sub.filePath : `/${sub.filePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 hover:underline text-xs font-medium"
                          style={{ color: BRAND.primary }}
                        >
                          <FileArchive size={14} />
                          Download
                        </a>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${
                            sub.status === 'accepted'
                              ? 'bg-green-50 text-green-600'
                              : sub.status === 'rejected'
                                ? 'bg-red-50 text-red-600'
                                : 'bg-sky-50 text-[#0264E2]'
                          }`}
                        >
                          {sub.status === 'accepted' ? (
                            <CheckCircle size={11} />
                          ) : sub.status === 'rejected' ? (
                            <XCircle size={11} />
                          ) : (
                            <Clock size={11} />
                          )}
                          {sub.status === 'submitted'
                            ? 'Pending Review'
                            : sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {sub.status === 'submitted' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => acceptSubmission(sub.id)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-50 text-green-600 text-xs font-semibold hover:bg-green-100 transition-colors"
                            >
                              <CheckCircle size={12} />
                              Accept
                            </button>
                            <button
                              onClick={() => setRejectModal(sub)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-semibold hover:bg-red-100 transition-colors"
                            >
                              <XCircle size={12} />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {domainSubmissions.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400 text-sm">
                        No submissions yet for this domain.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>

      {addModal && activeTab && (
        <AddTaskModal
          domain={activeTab}
          onClose={() => setAddModal(false)}
          onAdd={(t) => setTasks((prev) => [...prev, t])}
        />
      )}
      {editModal && (
        <EditTaskModal
          task={editModal}
          onClose={() => setEditModal(null)}
          onEdit={(updatedTask) =>
            setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)))
          }
        />
      )}
      {rejectModal && (
        <RejectModal
          submission={rejectModal}
          onClose={() => setRejectModal(null)}
          onReject={rejectSubmission}
        />
      )}
    </AdminLayout>
  );
}

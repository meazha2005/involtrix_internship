'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { CheckSquare, Clock, Award, MessageCircle, ArrowRight, Activity } from 'lucide-react';
import StudentLayout from '@/layouts/StudentLayout';
import { useAuth } from '@/lib/auth-context';
import { BRAND } from '@/lib/brand';

interface DashboardData {
  stats: {
    tasksAssigned: number;
    tasksCompleted: number;
    tasksPending: number;
    certificateStatus: string;
  };
  activities: { text: string; time: string; type: 'success' | 'error' | 'info' }[];
  quickActions: {
    resubmissionCount: number;
    unreadCount: number;
  };
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/dashboard')
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: 'Tasks Assigned', value: data?.stats.tasksAssigned ?? '-', icon: CheckSquare, color: BRAND.primary },
    { label: 'Tasks Completed', value: data?.stats.tasksCompleted ?? '-', icon: CheckSquare, color: '#10B981' },
    { label: 'Tasks Pending', value: data?.stats.tasksPending ?? '-', icon: Clock, color: '#F59E0B' },
    {
      label: 'Certificate',
      value: data?.stats.certificateStatus
        ? data.stats.certificateStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())
        : '-',
      icon: Award,
      color: BRAND.indigo,
    },
  ];

  const activities = data?.activities || [];
  const qa = data?.quickActions;

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center py-20">
          <div
            className="w-8 h-8 border-2 border-slate-200 rounded-full animate-spin"
            style={{ borderTopColor: BRAND.primary }}
          />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="max-w-6xl mx-auto">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl p-6 md:p-8 mb-6 text-white relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${BRAND.navy} 0%, ${BRAND.navySoft} 100%)`,
          }}
        >
          <div
            className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-20 -translate-y-1/2 translate-x-1/3"
            style={{ background: BRAND.gradient }}
          />
          <div className="relative z-10">
            <p className="text-white/55 text-sm mb-1">Welcome back,</p>
            <h1
              className="text-2xl md:text-3xl font-bold mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {user?.name || 'Student'}
            </h1>
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(6, 242, 255, 0.12)',
                color: BRAND.cyan,
                border: '1px solid rgba(6, 242, 255, 0.35)',
              }}
            >
              {user?.domain || 'Intern'}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-[#E2EAF5]"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: `${s.color}15` }}
                >
                  <s.icon size={18} style={{ color: s.color }} />
                </div>
              </div>
              <p
                className="text-2xl font-bold text-[#031430] mb-1"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {s.value}
              </p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-[#E2EAF5]"
          >
            <div className="flex items-center gap-2 mb-5">
              <Activity size={18} style={{ color: BRAND.primary }} />
              <h2
                className="font-bold text-[#031430]"
                style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem' }}
              >
                Recent Activity
              </h2>
            </div>
            <div className="flex flex-col gap-4">
              {activities.map((a, i) => (
                <div key={i} className="flex gap-3">
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      a.type === 'success'
                        ? 'bg-green-500'
                        : a.type === 'error'
                          ? 'bg-red-500'
                          : 'bg-[#00AFFF]'
                    }`}
                  />
                  <div>
                    <p className="text-sm text-slate-700">{a.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <p className="text-sm text-slate-400">No recent activity yet.</p>
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-[#E2EAF5]"
          >
            <h2
              className="font-bold text-[#031430] mb-5"
              style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem' }}
            >
              Quick Actions
            </h2>
            <div className="flex flex-col gap-3">
              <Link
                href="/student/tasks"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-[#00AFFF]/40 hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: `${BRAND.primary}15` }}
                  >
                    <CheckSquare size={16} style={{ color: BRAND.primary }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#031430]">View My Tasks</p>
                    <p className="text-xs text-slate-400">
                      {qa?.resubmissionCount
                        ? `${qa.resubmissionCount} task(s) needs resubmission`
                        : 'Check task status'}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-300 group-hover:text-[#0264E2] transition-colors"
                />
              </Link>

              <Link
                href="/student/chat"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-[#00AFFF]/40 hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-sky-50">
                    <MessageCircle size={16} style={{ color: BRAND.sky }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#031430]">Chat with Mentor</p>
                    <p className="text-xs text-slate-400">
                      {qa?.unreadCount ? `${qa.unreadCount} unread message(s)` : 'No new messages'}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-300 group-hover:text-[#0264E2] transition-colors"
                />
              </Link>

              <Link
                href="/student/certificate"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-[#00AFFF]/40 hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-indigo-50">
                    <Award size={16} style={{ color: BRAND.indigo }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#031430]">Certificate Status</p>
                    <p className="text-xs text-slate-400">Track tasks &amp; certificate</p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-300 group-hover:text-[#0264E2] transition-colors"
                />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </StudentLayout>
  );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Paperclip, MessageSquare, X, ArrowLeft } from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { type ChatMessage } from '@/lib/types';
import { BRAND } from '@/lib/brand';

export default function AdminChat() {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({});
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  const activeMessages = selectedStudentId ? conversations[selectedStudentId] || [] : [];
  const selectedStudent = students.find((s) => String(s.id) === String(selectedStudentId));

  const fetchSync = async () => {
    try {
      const res = await fetch('/api/admin/chat/sync');
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students);
        setConversations(data.conversations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSync();
    const interval = setInterval(fetchSync, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      fetch('/api/admin/chat/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: selectedStudentId }),
      }).then(() => fetchSync());
    }
  }, [selectedStudentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, selectedStudentId]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !attachment) return;
    if (!selectedStudentId) return;

    const tempId = `admin-${Date.now()}`;
    const msg: ChatMessage = {
      id: tempId,
      senderId: 'admin',
      senderName: BRAND.mentorName,
      senderRole: 'admin',
      content: input.trim() || (attachment ? `Sent attachment: ${attachment.name}` : ''),
      timestamp: new Date().toISOString(),
      attachment: attachment ? { name: attachment.name, url: '#' } : undefined,
    };

    setConversations((prev) => ({
      ...prev,
      [selectedStudentId]: [...(prev[selectedStudentId] || []), msg],
    }));

    const formData = new FormData();
    formData.append('student_id', selectedStudentId);
    if (input.trim()) formData.append('content', input.trim());
    if (attachment) formData.append('file', attachment);

    setInput('');
    setAttachment(null);

    try {
      await fetch('/api/admin/chat/messages', {
        method: 'POST',
        body: formData,
      });
      fetchSync();
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const getLastMessage = (studentId: string) => {
    const msgs = conversations[studentId] || [];
    return msgs[msgs.length - 1];
  };

  const getUnreadCount = (studentId: string) => {
    const msgs = conversations[studentId] || [];
    return msgs.filter((m) => m.senderRole === 'student' && !m.is_read).length;
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)]">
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
      <div className="max-w-6xl mx-auto h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)] flex gap-4">
        {/* Student List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`${
            selectedStudentId ? 'hidden md:flex' : 'flex'
          } w-full md:w-72 md:flex-shrink-0 bg-white rounded-xl shadow-sm border border-[#E2EAF5] flex-col overflow-hidden`}
        >
          <div className="px-4 py-4 border-b border-slate-100">
            <h2
              className="font-bold text-[#031430] text-sm"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Conversations
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {students
              .slice()
              .sort((a, b) => {
                const unreadA = getUnreadCount(a.id);
                const unreadB = getUnreadCount(b.id);
                if ((unreadA > 0) !== (unreadB > 0)) return unreadA > 0 ? -1 : 1;
                const lastA = getLastMessage(a.id);
                const lastB = getLastMessage(b.id);
                const timeA = lastA ? new Date(lastA.timestamp).getTime() : 0;
                const timeB = lastB ? new Date(lastB.timestamp).getTime() : 0;
                return timeB - timeA;
              })
              .map((student) => {
                const lastMsg = getLastMessage(student.id);
                const unread = getUnreadCount(student.id);
                const isActive = selectedStudentId === student.id;

                return (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`w-full px-4 py-3.5 flex items-center gap-3 text-left transition-colors border-b border-slate-50 ${
                      isActive ? 'bg-sky-50' : 'hover:bg-[#F7FAFF]'
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      {student.photo ? (
                        <img
                          src={student.photo}
                          alt={student.name}
                          className="w-10 h-10 rounded-full bg-slate-100 object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                          {student.name[0]}
                        </div>
                      )}
                      {unread > 0 && (
                        <div
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: BRAND.primary }}
                        >
                          {unread}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isActive ? 'text-[#031430]' : 'text-slate-700'
                          }`}
                        >
                          {student.name}
                        </p>
                        {lastMsg && (
                          <p className="text-xs text-slate-400 flex-shrink-0 ml-1">
                            {formatTime(lastMsg.timestamp)}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {lastMsg ? lastMsg.content : 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })}
            {students.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">
                No student conversations yet.
              </div>
            )}
          </div>
        </motion.div>

        {/* Chat Window */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`${
            selectedStudentId ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col bg-white rounded-xl shadow-sm border border-[#E2EAF5] overflow-hidden`}
        >
          {selectedStudentId ? (
            <>
              <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-3">
                <button
                  onClick={() => setSelectedStudentId(null)}
                  className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg mr-1 flex-shrink-0"
                >
                  <ArrowLeft size={18} className="text-slate-600" />
                </button>
                {selectedStudent && (
                  <>
                    {selectedStudent.photo ? (
                      <img
                        src={selectedStudent.photo}
                        alt={selectedStudent.name}
                        className="w-9 h-9 rounded-full bg-slate-100 flex-shrink-0 object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs flex-shrink-0">
                        {selectedStudent.name[0]}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p
                        className="font-bold text-[#031430] text-sm truncate"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {selectedStudent.name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{selectedStudent.domain}</p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 bg-[#F7FAFF] flex flex-col gap-2">
                {activeMessages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <MessageSquare size={32} className="mb-2 opacity-30" />
                    <p className="text-sm">No messages yet. Start the conversation.</p>
                  </div>
                )}
                {activeMessages.map((msg) => {
                  const isAdmin = msg.senderRole === 'admin';
                  return (
                    <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                      {!isAdmin && selectedStudent?.photo && (
                        <img
                          src={selectedStudent.photo}
                          alt=""
                          className="w-7 h-7 rounded-full mr-2 self-end mb-1 flex-shrink-0 object-cover"
                        />
                      )}
                      <div
                        className={`max-w-[75%] md:max-w-[65%] flex flex-col ${
                          isAdmin ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className="px-4 py-2.5 rounded-2xl text-sm"
                          style={
                            isAdmin
                              ? {
                                  background: BRAND.gradient,
                                  color: '#fff',
                                  borderBottomRightRadius: '4px',
                                }
                              : {
                                  background: '#fff',
                                  color: '#0F2547',
                                  borderBottomLeftRadius: '4px',
                                  border: '1px solid #dbe6f5',
                                }
                          }
                        >
                          {msg.content}
                          {msg.attachment && (
                            <a
                              href={msg.attachment.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 text-xs opacity-85 hover:underline mt-1"
                            >
                              <Paperclip size={11} />
                              {msg.attachment.name}
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{formatTime(msg.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {attachment && (
                <div className="px-4 py-2 bg-sky-50 border-t border-sky-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-[#0F2547]">
                    <Paperclip size={14} style={{ color: BRAND.primary }} />
                    <span className="truncate max-w-[200px]">{attachment.name}</span>
                  </div>
                  <button
                    onClick={() => setAttachment(null)}
                    className="p-1 hover:bg-sky-100 rounded"
                  >
                    <X size={14} className="text-slate-500" />
                  </button>
                </div>
              )}

              <form
                onSubmit={sendMessage}
                className="px-4 py-3 border-t border-slate-100 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
                >
                  <Paperclip size={18} />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 bg-[#F7FAFF] min-w-0"
                />
                <button
                  type="submit"
                  disabled={!input.trim() && !attachment}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:opacity-90 disabled:opacity-40 flex-shrink-0"
                  style={{ background: BRAND.gradient }}
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <MessageSquare size={40} className="mb-3 opacity-20" />
              <p className="text-sm">Select a student to start chatting</p>
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
}

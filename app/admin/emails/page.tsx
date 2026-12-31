'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  Mail,
  Send,
  Check,
  Clock,
  X,
  Loader2,
  AlertCircle,
  Info,
  FileText,
  CheckCircle2,
  XCircle,
  Paperclip,
  Trash2,
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import { toast } from 'sonner';
import { upload } from '@vercel/blob/client';
import { BRAND, getDomainColor } from '@/lib/brand';

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface Student {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'blocked';
  certificateStatus: 'locked' | 'payment_pending' | 'under_review' | 'issued';
  completionEmailSent: number;
  tasksCompleted: number;
  requiredTasks?: number;
  hasPaid?: number | boolean;
  domain: string;
  completedProjects: string | null;
  certificateNumber: string | null;
}

function generateEmailHtml({
  name,
  domain,
  project,
  personalNote,
  portalUrl,
  certificateNumber,
  attachments,
}: {
  name: string;
  domain: string;
  project: string;
  personalNote: string;
  portalUrl: string;
  certificateNumber: string;
  attachments: Array<{ filename: string; url: string }>;
}) {
  const personalNoteHtml = personalNote.trim()
    ? `<div style="margin: 20px 0; padding: 18px; background-color: #F4F9FF; border-left: 3px solid #0264E2; border-radius: 6px; font-style: italic; color: #334155; font-size: 14px; line-height: 1.6;">
         "${escapeHtml(personalNote).replace(/\n/g, '<br>')}"
       </div>`
    : '';

  const projectsList = project
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let projectHtml = '';
  if (projectsList.length > 0) {
    projectHtml = `<ol style="margin: 0; padding-left: 20px; color: #031430; font-weight: 600; line-height: 1.65; font-size: 14px;">`;
    projectsList.forEach((proj) => {
      projectHtml += `<li style="margin-bottom: 6px; color: #031430;">${escapeHtml(proj)}</li>`;
    });
    projectHtml += `</ol>`;
  } else {
    projectHtml = `<span style="color: #64748b; font-style: italic; font-size: 14px;">No projects completed yet</span>`;
  }

  let verificationHtml = '';
  if (certificateNumber.trim()) {
    const safeCert = escapeHtml(certificateNumber.trim());
    const verifyUrl = `${portalUrl.replace('/login', '')}/verify?cert=${encodeURIComponent(
      certificateNumber.trim()
    )}`;
    verificationHtml = `
      <div style="margin: 25px 0 10px 0; padding: 20px; border: 1px dashed #cbd8eb; border-radius: 8px; background-color: #f7faff; text-align: center;">
        <p style="margin: 0 0 12px 0; font-size: 13px; color: #475569;">
          <strong>Internship Certificate ID:</strong> <code style="font-family: monospace; color: #0264E2; background-color: #eff6ff; padding: 3px 8px; border-radius: 4px; font-size: 13px; font-weight: 600;">${safeCert}</code>
        </p>
        <p style="margin: 0;">
          <a href="${escapeHtml(verifyUrl)}" style="color: #0264E2; font-size: 13px; font-weight: 700; text-decoration: underline;" target="_blank">
            Verify Internship Certificate Authenticity Online
          </a>
        </p>
      </div>
    `;
  }

  let attachmentsHtml = '';
  if (attachments && attachments.length > 0) {
    attachmentsHtml = `
      <div style="margin: 25px 0 10px 0; padding: 18px; border: 1px solid #e2eaf5; border-radius: 8px; background-color: #f7faff;">
        <h4 style="margin: 0 0 10px 0; font-size: 13px; font-weight: 700; color: #031430; text-transform: uppercase;">
          Attachments included (${attachments.length}):
        </h4>
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #475569; line-height: 1.6;">
          ${attachments
            .map(
              (att) => `
            <li style="margin-bottom: 5px;">
              <a href="${escapeHtml(att.url)}" style="color: #0264E2; text-decoration: underline; font-weight: 600;" target="_blank">
                ${escapeHtml(att.filename)}
              </a>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>
    `;
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Internship Completion - ${BRAND.name}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f4f7fc;
      color: #0f2547;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(3, 20, 48, 0.06);
      border: 1px solid #e2eaf5;
    }
    .header {
      background-color: #031430;
      padding: 35px 30px;
      text-align: center;
      border-bottom: 4px solid #0264E2;
    }
    .brand-title {
      color: #06F2FF;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 0.08em;
      margin: 0;
    }
    .brand-subtitle {
      color: #94a3b8;
      font-size: 11px;
      margin: 6px 0 0 0;
      text-transform: uppercase;
      letter-spacing: 0.16em;
    }
    .content {
      padding: 40px 35px;
      line-height: 1.65;
      font-size: 15px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 700;
      color: #031430;
      margin-bottom: 20px;
    }
    .achievement-card {
      background-color: #f7faff;
      border: 1px solid #e2eaf5;
      border-left: 4px solid #0264E2;
      border-radius: 8px;
      padding: 20px;
      margin: 25px 0;
    }
    .detail-row {
      margin-bottom: 12px;
      font-size: 14px;
    }
    .detail-row:last-child {
      margin-bottom: 0;
    }
    .detail-label {
      font-weight: 700;
      color: #64748b;
      display: inline-block;
      width: 100px;
    }
    .detail-value {
      color: #031430;
      font-weight: 600;
    }
    .btn-container {
      text-align: center;
      margin: 35px 0 20px 0;
    }
    .btn {
      background: linear-gradient(135deg, #00AFFF 0%, #0264E2 55%, #662CF9 100%);
      color: #ffffff !important;
      text-decoration: none;
      padding: 13px 35px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 14px;
      display: inline-block;
    }
    .footer {
      background-color: #f7faff;
      padding: 25px 30px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid #e2eaf5;
    }
    .footer a {
      color: #0264E2;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="brand-title">${BRAND.name}</div>
      <div class="brand-subtitle">${BRAND.certTagline}</div>
    </div>
    <div class="content">
      <div class="greeting">Dear ${escapeHtml(name)},</div>
      <p>Congratulations! We are absolutely thrilled to inform you that you have successfully completed your internship program at <strong>${BRAND.fullName}</strong>.</p>

      <p>Throughout the duration of your internship, you have shown outstanding diligence, problem-solving skills, and a commitment to technical excellence. We deeply appreciate the hard work you put into learning and building.</p>

      <div class="achievement-card">
        <div class="detail-row">
          <span class="detail-label">Domain:</span>
          <span class="detail-value">${escapeHtml(domain)}</span>
        </div>
        <div class="detail-row" style="margin-top: 8px;">
          <span class="detail-label" style="display: block; margin-bottom: 6px;">Project(s):</span>
          <div style="padding-left: 5px;">${projectHtml}</div>
        </div>
        <div class="detail-row" style="margin-top: 12px;">
          <span class="detail-label">Status:</span>
          <span class="detail-value">Successfully Completed</span>
        </div>
      </div>

      <p>By completing the program requirements, you have demonstrated hands-on technical proficiency that meets industry standards. We believe this experience has equipped you with valuable skills that will help you excel in your future career endeavors.</p>

      ${personalNoteHtml}

      <p>Your completion certificate is now available and can be reviewed, shared, or downloaded directly from your student portal.</p>

      ${verificationHtml}

      ${attachmentsHtml}

      <div class="btn-container">
        <a href="${portalUrl}" class="btn" target="_blank">Go to Student Portal</a>
      </div>

      <p>On behalf of everyone at ${BRAND.fullName}, we wish you the absolute best in all your future professional achievements. Keep learning, engineering, and building!</p>

      <p style="margin-top: 35px; line-height: 1.5;">Warm regards,<br>
      <span style="color: #0264E2; font-weight: 700;">The Team at ${BRAND.name}</span></p>
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} ${BRAND.fullName}. All rights reserved.</p>
      <p>Questions? Contact us at <a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
    </div>
  </div>
</body>
</html>`;
}

interface ComposeModalProps {
  student: Student;
  onClose: () => void;
  onSuccess: () => void;
}

function ComposeEmailModal({ student, onClose, onSuccess }: ComposeModalProps) {
  const [subject, setSubject] = useState(
    `${BRAND.name} - Internship Completion & Congratulations!`
  );
  const [customName, setCustomName] = useState(student.name);
  const [projectName, setProjectName] = useState(
    student.completedProjects || 'Assigned Internship Tasks'
  );
  const [certId, setCertId] = useState(student.certificateNumber || '');
  const [personalNote, setPersonalNote] = useState('');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [sending, setSending] = useState(false);
  const [attachments, setAttachments] = useState<
    Array<{ id: string; filename: string; url: string; size: number; status: 'uploading' | 'uploaded' | 'error' }>
  >([]);

  const [portalUrl, setPortalUrl] = useState(`${BRAND.portalUrl}/login`);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPortalUrl(`${window.location.origin}/login`);
    }
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const tempId = Date.now().toString() + Math.random().toString(36).substring(2, 9);
      setAttachments((prev) => [
        ...prev,
        { id: tempId, filename: file.name, url: '', size: file.size, status: 'uploading' },
      ]);

      try {
        const blob = await upload(`involtrix/emails/${Date.now()}-${file.name}`, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/emails/upload',
        });

        setAttachments((prev) =>
          prev.map((att) =>
            att.id === tempId ? { ...att, url: blob.url, status: 'uploaded' } : att
          )
        );
        toast.success(`Uploaded ${file.name} successfully!`);
      } catch (err) {
        console.error('Upload error:', err);
        setAttachments((prev) =>
          prev.map((att) => (att.id === tempId ? { ...att, status: 'error' } : att))
        );
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    if (e.target) e.target.value = '';
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  const emailBodyHtml = generateEmailHtml({
    name: customName,
    domain: student.domain,
    project: projectName,
    personalNote,
    portalUrl,
    certificateNumber: certId,
    attachments: attachments
      .filter((att) => att.status === 'uploaded')
      .map((att) => ({ filename: att.filename, url: att.url })),
  });

  const handleSend = async () => {
    setSending(true);
    try {
      const response = await fetch('/api/admin/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          emailSubject: subject,
          emailBody: emailBodyHtml,
          attachments: attachments
            .filter((att) => att.status === 'uploaded')
            .map((att) => ({ filename: att.filename, url: att.url })),
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(`Completion email sent successfully to ${student.name}!`);
        onSuccess();
        onClose();
      } else {
        toast.error(data.error || 'Failed to send email.');
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred while sending the email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', duration: 0.4 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-[#F7FAFF]">
          <div>
            <h3
              className="font-bold text-[#031430] flex items-center gap-2"
              style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem' }}
            >
              <Mail size={18} style={{ color: BRAND.primary }} />
              Compose Internship Completion Email
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Review, personalize, and send a branded email to {student.name}.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 min-h-0">
          <div className="md:col-span-5 p-6 border-r border-slate-100 flex flex-col gap-4 overflow-y-auto">
            <div className="flex border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold">
              <button
                onClick={() => setActiveTab('edit')}
                className={`flex-1 py-2 text-center transition-all ${
                  activeTab === 'edit' ? 'text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
                style={activeTab === 'edit' ? { background: BRAND.gradient } : {}}
              >
                Edit Details
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex-1 py-2 text-center transition-all ${
                  activeTab === 'preview' ? 'text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
                style={activeTab === 'preview' ? { background: BRAND.gradient } : {}}
              >
                Live Preview
              </button>
            </div>

            {activeTab === 'edit' ? (
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Recipient Email
                  </label>
                  <input
                    type="text"
                    value={student.email}
                    disabled
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject line"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 focus:border-[#0264E2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Student Name (as written in mail)
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Student Name"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 focus:border-[#0264E2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Project Names (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Project Name"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 focus:border-[#0264E2]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Pre-filled with student&apos;s accepted tasks. Editable.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Certificate ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={certId}
                    onChange={(e) => setCertId(e.target.value)}
                    placeholder={`e.g. ${BRAND.codePrefix}-2026-XXXXXX`}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 focus:border-[#0264E2]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Loads automatically if certificate is generated.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Personal Note (Optional)
                  </label>
                  <textarea
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Add a personalized note or feedback here."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/25 focus:border-[#0264E2] resize-none"
                  />
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Paperclip size={14} className="text-slate-400" />
                    Attachments (Max 25MB total recommended)
                  </label>

                  <div className="flex items-center gap-3 mb-3">
                    <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-slate-300 rounded-lg text-xs font-semibold text-slate-600 cursor-pointer hover:bg-slate-50 hover:border-[#0264E2] transition-colors w-full justify-center">
                      <Paperclip size={14} />
                      Choose File to Attach
                      <input type="file" multiple onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>

                  {attachments.length > 0 && (
                    <div className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 max-h-[160px] overflow-y-auto">
                      {attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between gap-3 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <Paperclip size={14} className="text-slate-400 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-slate-700 truncate" title={att.filename}>
                                {att.filename}
                              </p>
                              <p className="text-[10px] text-slate-400">{formatSize(att.size)}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {att.status === 'uploading' && (
                              <div className="flex items-center gap-1 text-[10px] text-[#0264E2] font-semibold">
                                <Loader2 size={12} className="animate-spin" />
                                <span>Uploading...</span>
                              </div>
                            )}
                            {att.status === 'uploaded' && (
                              <span className="text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5">
                                <Check size={10} />
                                Ready
                              </span>
                            )}
                            {att.status === 'error' && (
                              <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded font-semibold flex items-center gap-0.5">
                                <AlertCircle size={10} />
                                Error
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveAttachment(att.id)}
                              className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors"
                              title="Remove Attachment"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 py-2">
                <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-100 flex gap-2">
                  <Info size={15} style={{ color: BRAND.primary }} className="flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-[#0F2547] leading-normal">
                    This is the raw data mapped into the email template. Inspect the right panel to
                    preview the HTML email.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Subject
                    </span>
                    <span className="font-semibold text-slate-700 break-all">{subject}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Recipient
                    </span>
                    <span className="font-semibold text-slate-700 break-all">{student.email}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Intern Name
                    </span>
                    <span className="font-semibold text-slate-700">{customName}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Domain
                    </span>
                    <span className="font-semibold text-slate-700">{student.domain}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Certificate ID
                    </span>
                    <span className="font-semibold text-slate-700">{certId || 'None'}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg col-span-2">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Project Name
                    </span>
                    <span className="font-semibold text-slate-700">{projectName}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-7 bg-slate-100 p-4 md:p-6 flex flex-col justify-between overflow-y-auto">
            <div className="flex-1 flex flex-col justify-center bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
              <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
                <span>Subject: {subject}</span>
                <span className="bg-green-50 border border-green-200 text-green-700 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">
                  HTML Branded
                </span>
              </div>
              <iframe
                title="Email Live Preview"
                srcDoc={emailBodyHtml}
                className="w-full flex-1 border-0 min-h-[350px] md:min-h-[420px]"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#F7FAFF] border-t border-slate-100 flex items-center justify-between px-6">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Info size={14} style={{ color: BRAND.primary }} />
            <span>Updates database state to &ldquo;Sent&rdquo; once dispatched.</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={sending}
              className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={sending || attachments.some((att) => att.status === 'uploading')}
              className="px-5 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: BRAND.gradient,
                fontFamily: 'var(--font-heading)',
                fontSize: '0.8rem',
                letterSpacing: '0.04em',
              }}
            >
              {sending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Sending...
                </>
              ) : attachments.some((att) => att.status === 'uploading') ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Send size={13} />
                  Send Email
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminEmails() {
  const [students, setStudents] = useState<Student[]>([]);
  const [domains, setDomains] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [emailStatusFilter, setEmailStatusFilter] = useState<'all' | 'sent' | 'pending' | 'not_eligible'>('all');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      const [res, domRes] = await Promise.all([
        fetch('/api/admin/emails'),
        fetch('/api/domains'),
      ]);
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students || []);
      } else {
        toast.error('Failed to load students data.');
      }
      if (domRes.ok) {
        const dData = await domRes.json();
        setDomains(dData.domains || []);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const getEmailStatus = (s: Student): 'sent' | 'pending' | 'not_eligible' => {
    const reqTasks = Math.max(1, Number(s.requiredTasks) || 2);
    if (s.completionEmailSent === 1) return 'sent';
    if (Boolean(s.hasPaid) && s.tasksCompleted >= reqTasks) return 'pending';
    return 'not_eligible';
  };

  const filtered = students.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchDomain = domainFilter === 'all' || s.domain === domainFilter;
    const status = getEmailStatus(s);
    const matchStatus = emailStatusFilter === 'all' || status === emailStatusFilter;
    return matchSearch && matchDomain && matchStatus;
  });

  const totalCompleted = students.filter(
    (s) => Boolean(s.hasPaid) && s.tasksCompleted >= Math.max(1, Number(s.requiredTasks) || 2)
  ).length;
  const emailsSent = students.filter((s) => s.completionEmailSent === 1).length;
  const emailsPending = students.filter(
    (s) =>
      Boolean(s.hasPaid) &&
      s.tasksCompleted >= Math.max(1, Number(s.requiredTasks) || 2) &&
      s.completionEmailSent === 0
  ).length;

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <div
            className="w-10 h-10 border-4 border-slate-200 rounded-full animate-spin"
            style={{ borderTopColor: BRAND.primary }}
          />
          <p className="text-slate-500 text-sm font-semibold">Loading students and projects...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto pb-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1
                className="text-2xl font-bold text-[#031430] flex items-center gap-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                <span
                  className="p-2 rounded-xl inline-block"
                  style={{ background: `${BRAND.primary}12`, color: BRAND.primary }}
                >
                  <Mail size={22} />
                </span>
                Internship Completion Emails
              </h1>
              <p className="text-slate-500 text-sm mt-1.5">
                Compose, personalize, and manually dispatch completion emails to successful interns.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            {[
              {
                title: 'Total Completed Interns',
                value: totalCompleted,
                desc: 'Paid & completed all required projects',
                icon: CheckCircle2,
                color: 'text-[#0264E2]',
                bg: 'bg-sky-50 border-sky-100',
              },
              {
                title: 'Emails Dispatched',
                value: emailsSent,
                desc: 'Sent completion credentials',
                icon: Check,
                color: 'text-green-600',
                bg: 'bg-green-50 border-green-100',
              },
              {
                title: 'Emails Pending Dispatch',
                value: emailsPending,
                desc: 'Eligible for manual notification',
                icon: Clock,
                color: 'text-[#662CF9]',
                bg: 'bg-indigo-50 border-indigo-100',
              },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl border border-[#E2EAF5] bg-white shadow-sm flex items-start justify-between gap-4 transition-all hover:shadow-md"
              >
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {stat.title}
                  </p>
                  <h3
                    className="text-3xl font-extrabold text-[#031430] mt-2"
                    style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem' }}
                  >
                    {stat.value}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{stat.desc}</p>
                </div>
                <div className={`p-3 rounded-xl border ${stat.bg} ${stat.color}`}>
                  <stat.icon size={20} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#E2EAF5] mb-6 flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-[240px] px-3 py-2 bg-[#F7FAFF] rounded-xl border border-[#E2EAF5]">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students by name or email..."
                className="bg-transparent border-none text-sm w-full focus:outline-none text-[#031430]"
              />
            </div>
            <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <Filter size={14} />
                <span>Filters</span>
              </div>
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="text-sm border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none bg-white font-medium text-slate-700"
              >
                <option value="all">All Domains</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                value={emailStatusFilter}
                onChange={(e) => setEmailStatusFilter(e.target.value as any)}
                className="text-sm border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none bg-white font-medium text-slate-700"
              >
                <option value="all">All Email Status</option>
                <option value="pending">Pending Send</option>
                <option value="sent">Sent</option>
                <option value="not_eligible">Not Eligible</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-[#E2EAF5] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#F7FAFF] border-b border-slate-100 text-left">
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Domain
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Completed Projects (Tasks)
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Certificate
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Email Notification
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => {
                    const emailStatus = getEmailStatus(s);
                    const col = getDomainColor(s.domain);
                    return (
                      <tr key={s.id} className="hover:bg-[#F7FAFF]/60 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                              style={{ background: `${BRAND.primary}12`, color: BRAND.primary }}
                            >
                              {s.name[0]}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#031430]">{s.name}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{s.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className="text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
                            style={{ background: `${col}15`, color: col }}
                          >
                            {s.domain}
                          </span>
                        </td>

                        <td className="px-6 py-4 max-w-xs">
                          {s.completedProjects ? (
                            <div className="flex items-start gap-1.5">
                              <FileText size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />
                              <span className="text-xs font-medium text-slate-700 line-clamp-2">
                                {s.completedProjects}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">No tasks accepted</span>
                          )}
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            Progress: {s.tasksCompleted}/{s.requiredTasks || 2} tasks
                            {!s.hasPaid && (
                              <span className="ml-1.5 text-amber-600 font-semibold">· Unpaid</span>
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full capitalize border ${
                              s.certificateStatus === 'issued'
                                ? 'bg-green-50 border-green-200 text-green-700'
                                : s.certificateStatus === 'under_review'
                                  ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                                  : s.certificateStatus === 'payment_pending'
                                    ? 'bg-sky-50 border-sky-200 text-[#0264E2]'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            {s.certificateStatus.replace('_', ' ')}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          {emailStatus === 'sent' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
                              <CheckCircle2 size={12} />
                              Sent
                            </span>
                          )}
                          {emailStatus === 'pending' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#662CF9] bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 animate-pulse">
                              <Clock size={12} />
                              Pending
                            </span>
                          )}
                          {emailStatus === 'not_eligible' && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                              <XCircle size={12} />
                              Not Completed
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {emailStatus !== 'not_eligible' ? (
                            <button
                              onClick={() => setSelectedStudent(s)}
                              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all inline-flex items-center gap-1.5"
                              style={
                                emailStatus === 'sent'
                                  ? { color: '#475569', borderColor: '#cbd5e1', background: '#fff' }
                                  : {
                                      color: '#fff',
                                      background: BRAND.gradient,
                                      borderColor: 'transparent',
                                    }
                              }
                            >
                              <Mail size={13} />
                              {emailStatus === 'sent' ? 'Resend Email' : 'Compose & Send'}
                            </button>
                          ) : (
                            <button
                              disabled
                              title="Intern must complete payment and all required tasks first"
                              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed inline-flex items-center gap-1.5"
                            >
                              <Mail size={13} />
                              Compose
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="text-center py-16">
                  <Mail className="mx-auto text-slate-300 mb-3" size={40} />
                  <p className="text-slate-400 text-sm font-medium">
                    No students found matching your filters.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedStudent && (
          <ComposeEmailModal
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
            onSuccess={fetchStudents}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}

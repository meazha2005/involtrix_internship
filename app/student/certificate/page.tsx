'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Award, CheckCircle, XCircle, Clock, AlertCircle, Download, Laptop } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import StudentLayout from '@/layouts/StudentLayout';
import { BRAND } from '@/lib/brand';

interface Task {
  id: number;
  title: string;
  status: 'pending' | 'submitted' | 'accepted' | 'rejected';
}

interface Payment {
  id: number;
  amount: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: 'pending' | 'verified' | 'rejected';
  certificate_generated: number;
  submitted_at: string;
}

interface Certificate {
  cert_number: string;
  issued_at: string;
}

interface CertificateData {
  student: {
    id: number;
    name: string;
    email: string;
    phone: string;
    domain: string;
    tasksCompleted: number;
    requiredTasks?: number;
    certificateStatus: 'locked' | 'payment_pending' | 'under_review' | 'issued';
  };
  tasks: Task[];
  payment: Payment | null;
  certificate: Certificate | null;
}

function getNameFontSize(name: string, forPrint: boolean): string {
  const len = name.length;
  if (forPrint) {
    if (len <= 12) return '28px';
    if (len <= 18) return '23px';
    if (len <= 24) return '18px';
    return '15px';
  }
  if (len <= 12) return 'clamp(18px, 3.5vw, 30px)';
  if (len <= 18) return 'clamp(15px, 2.8vw, 24px)';
  if (len <= 24) return 'clamp(13px, 2.2vw, 20px)';
  return 'clamp(11px, 1.8vw, 17px)';
}

function CertificateCard({
  student,
  certificate,
  forPrint = false,
}: {
  student: CertificateData['student'];
  certificate: Certificate | null;
  forPrint?: boolean;
}) {
  const verifyUrl =
    certificate && typeof window !== 'undefined'
      ? `${window.location.origin}/verify?cert=${certificate.cert_number}`
      : '';

  return (
    <div
      style={{
        width: forPrint ? '297mm' : '100%',
        height: forPrint ? '210mm' : undefined,
        aspectRatio: forPrint ? undefined : '1.414',
        background: '#FDFEFF',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Space Grotesk', 'Inter', sans-serif",
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ height: 6, background: BRAND.gradientH, flexShrink: 0 }} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: forPrint ? '28px 48px 24px' : '6% 8% 5%',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: forPrint ? 20 : '4%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: forPrint ? 16 : 12 }}>
            <img
              src={BRAND.logoMark}
              alt={`${BRAND.fullName} Logo`}
              style={{
                height: forPrint ? '62px' : 'clamp(44px, 7vw, 62px)',
                width: 'auto',
                display: 'block',
                flexShrink: 0,
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: forPrint ? '22px' : 'clamp(16px, 3vw, 24px)',
                  letterSpacing: '0.12em',
                  color: BRAND.navy,
                  lineHeight: 1,
                }}
              >
                {BRAND.shortName}
              </div>
              <div
                style={{
                  fontSize: forPrint ? '8px' : 'clamp(7px, 1vw, 9px)',
                  letterSpacing: '0.26em',
                  color: BRAND.primary,
                  textTransform: 'uppercase',
                  marginTop: 4,
                  fontWeight: 600,
                }}
              >
                {BRAND.certTagline}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: forPrint ? '8px' : 'clamp(7px, 1vw, 9px)',
                letterSpacing: '0.3em',
                color: '#64748b',
                textTransform: 'uppercase',
              }}
            >
              Certificate No.
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: forPrint ? '10px' : 'clamp(8px, 1.2vw, 11px)',
                color: BRAND.navySoft,
                marginTop: 2,
              }}
            >
              {certificate?.cert_number || '—'}
            </div>
          </div>
        </div>

        <div
          style={{
            height: 1,
            background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)',
            marginBottom: forPrint ? 20 : '4%',
          }}
        />

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: forPrint ? '9px' : 'clamp(8px, 1.2vw, 11px)',
              color: '#64748b',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              marginBottom: forPrint ? 10 : '2%',
            }}
          >
            This is to certify that
          </div>

          <div
            style={{
              fontSize: getNameFontSize(student.name, forPrint),
              color: BRAND.navy,
              fontWeight: 700,
              letterSpacing: '0.02em',
              lineHeight: 1.1,
              marginBottom: forPrint ? 16 : '2.5%',
            }}
          >
            {student.name}
          </div>

          <div
            style={{
              width: forPrint ? 60 : '10%',
              height: 3,
              borderRadius: 999,
              background: BRAND.gradientH,
              marginBottom: forPrint ? 16 : '2.5%',
            }}
          />

          <div
            style={{
              fontSize: forPrint ? '9px' : 'clamp(8px, 1.1vw, 11px)',
              color: '#475569',
              maxWidth: forPrint ? 360 : '58%',
              lineHeight: 1.7,
              marginBottom: forPrint ? 14 : '2%',
            }}
          >
            has successfully completed the internship program and demonstrated exceptional skills
            and dedication in the domain of
          </div>

          <div
            style={{
              fontWeight: 700,
              fontSize: forPrint ? '15px' : 'clamp(11px, 2vw, 17px)',
              letterSpacing: '0.18em',
              color: BRAND.primary,
              textTransform: 'uppercase',
            }}
          >
            {student.domain}
          </div>
        </div>

        <div
          style={{
            height: 1,
            background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)',
            margin: `${forPrint ? '20px' : '4%'} 0 ${forPrint ? '16px' : '3%'}`,
          }}
        />

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            {certificate ? (
              <div
                style={{
                  padding: 6,
                  background: '#fff',
                  border: '1px solid #dbe6f5',
                  borderRadius: 4,
                }}
              >
                <QRCodeSVG value={verifyUrl} size={forPrint ? 100 : 88} level="H" fgColor={BRAND.navy} />
              </div>
            ) : (
              <div style={{ width: 100, height: 100, background: '#e2eaf5', borderRadius: 4 }} />
            )}
            <div
              style={{
                fontSize: forPrint ? '7px' : 'clamp(6px, 0.9vw, 8px)',
                letterSpacing: '0.18em',
                color: '#64748b',
                textTransform: 'uppercase',
              }}
            >
              Scan to Verify
            </div>
          </div>

          <div
            style={{
              minWidth: forPrint ? 180 : '28%',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                height: forPrint ? '52px' : 'clamp(38px, 6vw, 56px)',
                borderBottom: '1px solid #94a3b8',
                marginBottom: 6,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 2,
              }}
            >
              <img
                src={BRAND.signature}
                alt="Authorized Signature"
                style={{
                  height: forPrint ? '48px' : 'clamp(34px, 5.5vw, 52px)',
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
            <div
              style={{
                fontSize: forPrint ? '8px' : 'clamp(7px, 1vw, 9px)',
                letterSpacing: '0.2em',
                color: '#64748b',
                textTransform: 'uppercase',
                marginBottom: 3,
              }}
            >
              Authorized By
            </div>
            <div
              style={{
                fontSize: forPrint ? '11px' : 'clamp(9px, 1.2vw, 12px)',
                color: BRAND.navy,
                fontWeight: 600,
              }}
            >
              {BRAND.signerTitle}
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: 4, background: BRAND.gradientH, flexShrink: 0 }} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 40px,
            rgba(2,100,226,0.02) 40px,
            rgba(2,100,226,0.02) 41px
          )`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

const CERT_FONTS_CSS_URL =
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';

let cachedFontEmbedCSSPromise: Promise<string> | null = null;

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function getCertFontEmbedCSS(): Promise<string> {
  if (!cachedFontEmbedCSSPromise) {
    cachedFontEmbedCSSPromise = (async () => {
      const cssRes = await fetch(CERT_FONTS_CSS_URL, { mode: 'cors' });
      if (!cssRes.ok) throw new Error(`Font CSS fetch failed: ${cssRes.status}`);
      let cssText = await cssRes.text();

      const urls = Array.from(new Set(cssText.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || []));
      const urlMap = new Map<string, string>();
      await Promise.all(
        urls.map(async (fontUrl) => {
          const fontRes = await fetch(fontUrl, { mode: 'cors' });
          if (!fontRes.ok) return;
          const dataUrl = await blobToDataUrl(await fontRes.blob());
          urlMap.set(fontUrl, dataUrl);
        })
      );

      for (const [fontUrl, dataUrl] of urlMap.entries()) {
        cssText = cssText.split(fontUrl).join(dataUrl);
      }
      return cssText;
    })().catch((err) => {
      cachedFontEmbedCSSPromise = null;
      throw err;
    });
  }
  return cachedFontEmbedCSSPromise;
}

async function downloadCertificateAsPDF(student: CertificateData['student']) {
  const element = document.getElementById('certificate-capture-root');
  if (!element) {
    alert('Certificate element not found in DOM.');
    return;
  }

  const [{ toPng }, { default: jsPDF }] = await Promise.all([
    import('html-to-image'),
    import('jspdf'),
  ]);

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  let fontEmbedCSS: string | undefined;
  try {
    fontEmbedCSS = await getCertFontEmbedCSS();
  } catch (err) {
    console.warn('Could not inline certificate webfonts; using fallback fonts:', err);
  }

  const rect = element.getBoundingClientRect();
  const captureWidth = Math.round(rect.width);
  const captureHeight = Math.round(rect.height);

  // Use browser-native SVG foreignObject rendering (html-to-image) instead of
  // html2canvas so flex centering, webfonts, letter-spacing, and gradients match
  // the on-screen certificate pixel-for-pixel.
  const imgData = await toPng(element, {
    width: captureWidth,
    height: captureHeight,
    pixelRatio: 4,
    backgroundColor: '#FDFEFF',
    fontEmbedCSS,
    skipFonts: !fontEmbedCSS,
    cacheBust: false,
    style: {
      margin: '0',
      transform: 'none',
    },
  });

  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const A4_W = 297;
  const A4_H = 210;
  pdf.addImage(imgData, 'PNG', 0, 0, A4_W, A4_H, undefined, 'FAST');
  pdf.save(`${BRAND.codePrefix}_Certificate_${student.name.replace(/\s+/g, '_')}.pdf`);
}

export default function StudentCertificate() {
  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetch('/api/student/certificate/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .catch((err) => console.error('Error fetching certificate status:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPDF = async () => {
    if (!data) return;
    setPdfLoading(true);
    try {
      await downloadCertificateAsPDF(data.student);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  if (!isDesktop) {
    return (
      <StudentLayout>
        <div className="max-w-xl mx-auto my-12 text-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 border border-[#E2EAF5]"
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: `${BRAND.primary}15` }}
            >
              <Laptop size={40} style={{ color: BRAND.primary }} />
            </div>
            <h1
              className="text-2xl font-bold text-[#031430] mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Desktop Only
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              For security, verification accuracy, and high-fidelity rendering/downloading of your
              official digital certificate, this section is restricted to laptop and desktop devices
              only.
            </p>
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  if (loading) {
    return (
      <StudentLayout>
        <div className="max-w-6xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-8 h-8 border-2 border-slate-200 rounded-full animate-spin"
              style={{ borderTopColor: BRAND.primary }}
            />
            <p className="text-slate-500 text-sm">Loading certificate status…</p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  if (!data) {
    return (
      <StudentLayout>
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-100 rounded-xl p-6 flex items-center gap-3">
            <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">
              Failed to load certificate information. Please refresh the page.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  const { student, tasks, payment, certificate } = data;
  const requiredTasks = Math.max(1, Number(student.requiredTasks) || 2);
  const acceptedCount = tasks.filter((t) => t.status === 'accepted').length;
  const allTasksAccepted = tasks.length > 0 && acceptedCount >= requiredTasks;
  const certStatus = student.certificateStatus;
  const isPaid = payment?.status === 'verified';

  const statusBanner = () => {
    if (certStatus === 'issued' && certificate) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-xl border border-green-200 bg-green-50 flex items-start gap-3 mb-6"
        >
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <Award size={16} className="text-green-600" />
          </div>
          <div>
            <p className="font-semibold text-green-800 text-sm">Certificate Issued!</p>
            <p className="text-green-700 text-sm mt-1">
              Certificate No: <strong>{certificate.cert_number}</strong> · Issued on{' '}
              {certificate.issued_at}
            </p>
          </div>
        </motion.div>
      );
    }
    if (allTasksAccepted || certStatus === 'under_review') {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-xl border border-yellow-200 bg-yellow-50 flex items-start gap-3 mb-6"
        >
          <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
            <Clock size={16} className="text-yellow-600" />
          </div>
          <div>
            <p className="font-semibold text-yellow-800 text-sm">
              All Tasks Completed — Certificate Pending
            </p>
            <p className="text-yellow-700 text-sm mt-1">
              Your registration fee is verified and all required tasks are accepted. Your
              certificate will be issued within 24 hours.
            </p>
          </div>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <StudentLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1
            className="text-2xl font-bold text-[#031430] mb-1"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Certificate
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Complete all {requiredTasks} required {requiredTasks === 1 ? 'task' : 'tasks'} to earn
            your verifiable {BRAND.fullName} internship certificate.
          </p>

          {statusBanner()}

          {/* Checklist */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#E2EAF5] mb-6">
            <h2
              className="font-bold text-[#031430] mb-4 text-sm"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Requirements ({acceptedCount}/{requiredTasks} tasks accepted)
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                {isPaid ? (
                  <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                ) : (
                  <Lock size={20} className="text-slate-300 flex-shrink-0" />
                )}
                <span className={`text-sm ${isPaid ? 'text-[#031430] font-medium' : 'text-slate-400'}`}>
                  Registration Fee Payment{payment?.amount ? ` — ₹${payment.amount}` : ''}
                </span>
                {isPaid && (
                  <span className="ml-auto text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    Verified ✓
                  </span>
                )}
              </div>

              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3">
                  {task.status === 'accepted' ? (
                    <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                  ) : task.status === 'rejected' ? (
                    <XCircle size={20} className="text-red-400 flex-shrink-0" />
                  ) : (
                    <Lock size={20} className="text-slate-300 flex-shrink-0" />
                  )}
                  <span
                    className={`text-sm ${
                      task.status === 'accepted' ? 'text-[#031430] font-medium' : 'text-slate-400'
                    }`}
                  >
                    {task.title}
                  </span>
                  {task.status === 'accepted' && (
                    <span className="ml-auto text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                      Accepted
                    </span>
                  )}
                  {task.status === 'rejected' && (
                    <span className="ml-auto text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                      Rejected
                    </span>
                  )}
                  {task.status === 'submitted' && (
                    <span className="ml-auto text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
                      Under Review
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Certificate Preview */}
          <div className="relative mb-6 rounded-xl overflow-hidden shadow-lg border border-[#DBE6F5] max-w-3xl mx-auto">
            {certStatus !== 'issued' && (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl"
                style={{ background: 'rgba(3,20,48,0.68)', backdropFilter: 'blur(6px)' }}
              >
                <div className="w-14 h-14 rounded-full flex items-center justify-center mb-3 bg-white/10 border border-white/20">
                  <Lock size={24} className="text-white" />
                </div>
                <p
                  className="text-white font-bold text-base mb-1"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Certificate Locked
                </p>
                <p className="text-white/70 text-xs text-center max-w-xs px-4">
                  {!allTasksAccepted
                    ? `Complete all ${requiredTasks} required ${requiredTasks === 1 ? 'task' : 'tasks'} (${acceptedCount}/${requiredTasks} accepted) to unlock your certificate.`
                    : 'All tasks accepted! Your certificate is being prepared and will be issued soon.'}
                </p>
              </div>
            )}

            <div
              id="certificate-capture-root"
              className={certStatus !== 'issued' ? 'opacity-20 pointer-events-none select-none' : ''}
            >
              <CertificateCard student={student} certificate={certificate} />
            </div>
          </div>

          {certStatus === 'issued' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center"
            >
              <button
                onClick={handleDownloadPDF}
                disabled={pdfLoading}
                className="flex items-center gap-2 px-7 py-3 rounded-lg text-white font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-60"
                style={{
                  background: BRAND.gradient,
                  fontFamily: 'var(--font-heading)',
                  fontSize: '0.85rem',
                }}
              >
                {pdfLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating PDF…
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Download Certificate (PDF)
                  </>
                )}
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </StudentLayout>
  );
}

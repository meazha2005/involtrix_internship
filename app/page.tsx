'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Wifi,
  Code2,
  Award,
  ArrowRight,
  CheckCircle,
  ChevronDown,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';
import BrandLogo from '@/components/BrandLogo';

const steps = [
  { num: '01', title: 'Register', desc: 'Sign up with your details and choose your domain of interest.' },
  { num: '02', title: 'Verify & Pay', desc: `Verify your email and pay ₹${BRAND.feeAmount} to enter the portal.` },
  { num: '03', title: 'Complete Tasks', desc: 'Submit your assigned domain tasks as ZIP files for mentor review.' },
  { num: '04', title: 'Get Certified', desc: 'Receive your industry-recognized certificate once all tasks pass.' },
];

const benefits = [
  { icon: Wifi, title: 'Online & Flexible', desc: 'Work from anywhere, at your own pace. No fixed schedule required.' },
  { icon: Code2, title: 'Real Projects', desc: 'Hands-on tasks that mirror real industry challenges and workflows.' },
  { icon: Award, title: 'Industry Certificate', desc: 'Earn a recognized certificate to boost your career prospects.' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function LandingPage() {
  const domainsRef = useRef<HTMLDivElement>(null);
  const [fetchedDomains, setFetchedDomains] = useState<
    { id: string; name: string; description: string; required_tasks?: number }[]
  >([]);

  useEffect(() => {
    fetch('/api/domains')
      .then((res) => res.json())
      .then((data) => {
        if (data.domains) setFetchedDomains(data.domains);
      })
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen">
      {/* ── NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4"
        style={{
          background: 'rgba(3, 20, 48, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(0, 175, 255, 0.18)',
        }}
      >
        <Link href="/" className="flex items-center">
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-white/75 hover:text-white text-sm transition-colors hidden sm:block">
            Login
          </Link>
          <Link
            href="/register"
            className="px-5 py-2 rounded text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{
              background: BRAND.gradient,
              fontFamily: 'var(--font-heading)',
              fontSize: '0.8rem',
              letterSpacing: '0.04em',
            }}
          >
            Apply Now
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
        style={{
          background: `radial-gradient(ellipse 55% 48% at 15% 18%, rgba(6, 242, 255, 0.12), transparent 65%),
                       radial-gradient(ellipse 50% 45% at 88% 22%, rgba(102, 44, 249, 0.18), transparent 65%),
                       radial-gradient(ellipse 45% 40% at 65% 88%, rgba(2, 100, 226, 0.14), transparent 65%),
                       ${BRAND.navy}`,
        }}
      >
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
          >
            <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
              <span
                className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold mb-6 border"
                style={{
                  borderColor: 'rgba(6, 242, 255, 0.35)',
                  color: BRAND.cyan,
                  background: 'rgba(6, 242, 255, 0.08)',
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.12em',
                }}
              >
                ONLINE INTERNSHIP PROGRAM
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.7 }}
              className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6"
              style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
            >
              Launch Your{' '}
              <span
                style={{
                  backgroundImage: BRAND.gradientText,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                Tech Career
              </span>
              <br />
              with {BRAND.shortName}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-white/65 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Join our online internship program. Work on real projects, get mentored by industry
              experts, and earn a recognized certificate — all from the comfort of your home.
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded text-white font-semibold text-sm transition-all hover:opacity-90 hover:scale-105"
                style={{
                  background: BRAND.gradient,
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.04em',
                }}
              >
                Apply Now
                <ArrowRight size={16} />
              </Link>
              <button
                onClick={() => domainsRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded text-white font-semibold text-sm border border-white/25 hover:border-[#00AFFF]/60 transition-all"
                style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.04em' }}
              >
                Explore Domains
              </button>
            </motion.div>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="mt-12 flex flex-wrap justify-center gap-8 text-white/50 text-sm"
            >
              <div className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: BRAND.cyan }} />
                <span>Structured Mentor Review</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: BRAND.sky }} />
                <span>Online &amp; Flexible</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle size={16} style={{ color: BRAND.indigo }} />
                <span>Certificate on Completion</span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown size={24} className="text-white/35" />
        </motion.div>
      </section>

      {/* ── BENEFITS ── */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="text-center mb-16"
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-sm font-semibold mb-3 uppercase tracking-widest"
              style={{ color: BRAND.primary, fontFamily: 'var(--font-heading)' }}
            >
              Why Choose Us
            </motion.p>
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold text-[#031430]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why {BRAND.fullName} Internship?
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="p-8 rounded-xl border border-[#E2EAF5] bg-white shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                  style={{ background: 'linear-gradient(135deg, rgba(6,242,255,0.14), rgba(2,100,226,0.12), rgba(102,44,249,0.12))' }}
                >
                  <b.icon size={28} style={{ color: BRAND.primary }} />
                </div>
                <h3
                  className="text-xl font-bold text-[#031430] mb-3"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {b.title}
                </h3>
                <p className="text-slate-500 leading-relaxed">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DOMAINS ── */}
      <section ref={domainsRef} className="py-24 px-6" style={{ background: BRAND.navy }}>
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="text-center mb-16"
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-sm font-semibold mb-3 uppercase tracking-widest"
              style={{ color: BRAND.cyan, fontFamily: 'var(--font-heading)' }}
            >
              Choose Your Path
            </motion.p>
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Internship Domains
            </motion.h2>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-white/55 mt-4 max-w-xl mx-auto"
            >
              Select the domain that aligns with your career goals. Each program is designed with
              industry-relevant tasks.
            </motion.p>
          </motion.div>

          {fetchedDomains.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {fetchedDomains.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.15 }}
                  whileHover={{ y: -8, borderColor: BRAND.sky }}
                  className="p-8 rounded-xl border border-white/10 transition-all duration-300 group flex flex-col"
                  style={{ background: BRAND.navySoft }}
                >
                  <h3
                    className="text-xl font-bold text-white mb-3"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {d.name}
                  </h3>
                  <p className="text-white/55 text-sm leading-relaxed mb-4 flex-1">
                    {d.description}
                  </p>
                  <p className="text-xs font-semibold mb-6" style={{ color: BRAND.cyan }}>
                    {d.required_tasks || 2} {(d.required_tasks || 2) === 1 ? 'task' : 'tasks'} required for certification
                  </p>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded text-sm font-semibold text-white transition-all hover:opacity-90 w-full justify-center"
                    style={{
                      background: BRAND.gradient,
                      fontFamily: 'var(--font-heading)',
                      fontSize: '0.8rem',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Enroll Now
                    <ArrowRight size={14} />
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div
              className="max-w-xl mx-auto text-center p-10 rounded-xl border border-white/10"
              style={{ background: BRAND.navySoft }}
            >
              <p className="text-white/75 font-medium mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                New Internship Domains Opening Soon
              </p>
              <p className="text-white/45 text-sm">
                Domains configured in the Admin Portal will appear here automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="text-center mb-16"
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-sm font-semibold mb-3 uppercase tracking-widest"
              style={{ color: BRAND.primary, fontFamily: 'var(--font-heading)' }}
            >
              Simple Process
            </motion.p>
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold text-[#031430]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              How It Works
            </motion.h2>
          </motion.div>

          <div className="relative">
            <div className="hidden md:block absolute top-10 left-[calc(12.5%+1rem)] right-[calc(12.5%+1rem)] h-0.5 bg-slate-100" />
            <div
              className="hidden md:block absolute top-10 left-[calc(12.5%+1rem)] right-[calc(12.5%+1rem)] h-0.5"
              style={{ background: BRAND.gradientH }}
            />

            <div className="grid md:grid-cols-4 gap-8">
              {steps.map((s, i) => (
                <motion.div
                  key={s.num}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-center"
                >
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 relative z-10"
                    style={{
                      background: i === 0 ? BRAND.gradient : '#fff',
                      border: i === 0 ? 'none' : '2px solid #DBE6F5',
                    }}
                  >
                    <span
                      className="font-bold text-lg"
                      style={{
                        fontFamily: 'var(--font-heading)',
                        color: i === 0 ? '#fff' : BRAND.primary,
                      }}
                    >
                      {s.num}
                    </span>
                  </div>
                  <h3
                    className="font-bold text-[#031430] mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {s.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CERTIFICATE PREVIEW ── */}
      <section className="py-24 px-6" style={{ background: '#F4F7FC' }}>
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="text-center mb-12"
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-sm font-semibold mb-3 uppercase tracking-widest"
              style={{ color: BRAND.primary, fontFamily: 'var(--font-heading)' }}
            >
              Your Achievement
            </motion.p>
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold text-[#031430]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Earn Your Certificate
            </motion.h2>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-slate-500 mt-4 max-w-xl mx-auto"
            >
              Verify your email, complete the ₹{BRAND.feeAmount} registration payment to enter the
              portal, and finish all required tasks to earn your industry-recognized internship
              certificate.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mx-auto"
          >
            {/* Professional Certificate Preview */}
            <div
              className="hidden sm:block bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#DBE6F5]"
              style={{ aspectRatio: '1.3', maxWidth: '100%', margin: '0 auto' }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#FDFEFF',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: "'Space Grotesk', 'Inter', sans-serif",
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                }}
              >
                {/* Top accent bar */}
                <div style={{ height: '2%', background: BRAND.gradientH, flexShrink: 0 }} />

                {/* Main content area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '6% 8% 5%' }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '4%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={BRAND.logoMark}
                        alt={`${BRAND.fullName} Logo`}
                        style={{ height: 'clamp(40px, 6vw, 56px)', width: 'auto' }}
                      />
                      <div>
                        <div
                          style={{
                            fontFamily: "'Space Grotesk', sans-serif",
                            fontWeight: 700,
                            fontSize: 'clamp(16px, 2.8vw, 22px)',
                            letterSpacing: '0.12em',
                            color: BRAND.navy,
                            lineHeight: 1,
                          }}
                        >
                          {BRAND.shortName}
                        </div>
                        <div
                          style={{
                            fontSize: 'clamp(7px, 0.9vw, 9px)',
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
                          fontSize: 'clamp(7px, 1vw, 9px)',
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
                          fontSize: 'clamp(8px, 1.2vw, 11px)',
                          color: BRAND.navySoft,
                          marginTop: 2,
                        }}
                      >
                        {BRAND.codePrefix}-XXXX-XXXXXX
                      </div>
                    </div>
                  </div>

                  {/* Thin divider */}
                  <div
                    style={{
                      height: 1,
                      background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)',
                      marginBottom: '4%',
                    }}
                  />

                  {/* Center body */}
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
                        fontSize: 'clamp(8px, 1.2vw, 11px)',
                        color: '#64748b',
                        letterSpacing: '0.22em',
                        textTransform: 'uppercase',
                        marginBottom: '2%',
                      }}
                    >
                      This is to certify that
                    </div>

                    <div
                      style={{
                        fontSize: 'clamp(18px, 3.5vw, 30px)',
                        color: BRAND.navy,
                        fontWeight: 700,
                        letterSpacing: '0.02em',
                        lineHeight: 1.1,
                        marginBottom: '2.5%',
                      }}
                    >
                      Your Name
                    </div>

                    <div
                      style={{
                        width: '10%',
                        height: 3,
                        borderRadius: 999,
                        background: BRAND.gradientH,
                        marginBottom: '2.5%',
                      }}
                    />

                    <div
                      style={{
                        fontSize: 'clamp(8px, 1.1vw, 11px)',
                        color: '#475569',
                        maxWidth: '58%',
                        lineHeight: 1.7,
                        marginBottom: '2%',
                      }}
                    >
                      has successfully completed the internship program and demonstrated exceptional
                      skills and dedication in the domain of
                    </div>

                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 'clamp(11px, 2vw, 17px)',
                        letterSpacing: '0.18em',
                        color: BRAND.primary,
                        textTransform: 'uppercase',
                      }}
                    >
                      {fetchedDomains[0]?.name || 'Embedded Systems & IoT'}
                    </div>
                  </div>

                  {/* Thin divider */}
                  <div
                    style={{
                      height: 1,
                      background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)',
                      margin: '4% 0 3%',
                    }}
                  />

                  {/* Footer row */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div
                        style={{
                          padding: 6,
                          background: '#fff',
                          border: '1px solid #dbe6f5',
                          borderRadius: 4,
                        }}
                      >
                        <QRCodeSVG value={BRAND.portalUrl} size={84} level="H" fgColor={BRAND.navy} />
                      </div>
                      <div
                        style={{
                          fontSize: 'clamp(6px, 0.9vw, 8px)',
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
                        minWidth: '28%',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: 'clamp(38px, 6vw, 56px)',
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
                            height: 'clamp(34px, 5.5vw, 52px)',
                            width: 'auto',
                            maxWidth: '100%',
                            objectFit: 'contain',
                            display: 'block',
                          }}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: 'clamp(7px, 1vw, 9px)',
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
                          fontSize: 'clamp(9px, 1.2vw, 12px)',
                          color: BRAND.navy,
                          fontWeight: 600,
                        }}
                      >
                        {BRAND.signerTitle}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom accent bar */}
                <div style={{ height: '1.5%', background: BRAND.gradientH, flexShrink: 0 }} />

                {/* Subtle watermark pattern */}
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
            </div>

            <div className="text-center mt-8">
              <p className="text-slate-500 mb-4">
                Verify your email &amp; pay ₹{BRAND.feeAmount} to enter the portal, then complete all
                required tasks to unlock your certificate
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-8 py-4 rounded text-white font-semibold text-sm transition-all hover:opacity-90"
                style={{
                  background: BRAND.gradient,
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.04em',
                }}
              >
                Start Your Journey
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-20 px-6" style={{ background: BRAND.gradient }}>
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="text-3xl md:text-4xl font-bold text-white mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Ready to Launch Your Career?
            </motion.h2>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="text-white/85 text-lg mb-8"
            >
              Join students who are advancing their engineering and tech journey with {BRAND.fullName}.
            </motion.p>
            <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-10 py-4 rounded bg-white font-semibold text-sm transition-all hover:bg-slate-50"
                style={{
                  color: BRAND.primary,
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.04em',
                }}
              >
                Register Now
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-12 px-6" style={{ background: BRAND.navy }}>
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-10">
            <div>
              <BrandLogo variant="dark" size="md" />
              <p className="text-white/50 text-sm mt-3 max-w-xs">
                Empowering students with real-world engineering and tech skills through our online
                internship program.
              </p>
            </div>
            <div className="flex flex-wrap gap-8 sm:gap-12">
              <div>
                <p
                  className="text-white/70 text-xs uppercase tracking-widest mb-3"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Program
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/register" className="text-white/45 hover:text-white text-sm transition-colors">
                    Apply Now
                  </Link>
                  <Link href="/login" className="text-white/45 hover:text-white text-sm transition-colors">
                    Student Login
                  </Link>
                  <Link href="/verify" className="text-white/45 hover:text-white text-sm transition-colors">
                    Verify Certificate
                  </Link>
                </div>
              </div>
              {fetchedDomains.length > 0 && (
                <div>
                  <p
                    className="text-white/70 text-xs uppercase tracking-widest mb-3"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Domains
                  </p>
                  <div className="flex flex-col gap-2">
                    {fetchedDomains.map((d) => (
                      <span key={d.id} className="text-white/45 text-sm">
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/35 text-sm">
              © {new Date().getFullYear()} {BRAND.fullName}. All rights reserved.
            </p>
            <p className="text-white/35 text-sm">{BRAND.portalDomain}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

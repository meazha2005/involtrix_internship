import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BRAND } from '@/lib/brand';

export interface InternshipCertificateProps {
  studentName: string;
  domain: string;
  certificate?: { cert_number: string; issued_at: string } | null;
  verifyOrigin: string;
  className?: string;
  id?: string;
}

const InternshipCertificate = forwardRef<HTMLDivElement, InternshipCertificateProps>(
  function InternshipCertificate(
    { studentName, domain, certificate, verifyOrigin, className = '', id },
    ref
  ) {
    const verifyUrl = certificate
      ? `${verifyOrigin}/verify?cert=${encodeURIComponent(certificate.cert_number)}`
      : '';

    return (
      <div
        ref={ref}
        id={id}
        className={`overflow-hidden bg-[#FDFEFF] ${className}`}
        style={{
          width: '794px',
          maxWidth: '100%',
          aspectRatio: '297 / 210',
          margin: '0 auto',
          boxShadow: '0 25px 50px -12px rgba(3,20,48,0.18)',
          border: '1px solid #dbe6f5',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Space Grotesk', 'Inter', sans-serif",
          boxSizing: 'border-box',
        }}
      >
        {/* Top accent bar */}
        <div style={{ height: 6, background: BRAND.gradientH, flexShrink: 0 }} />

        {/* Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '6% 8% 5%' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '4%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={BRAND.logoMark}
                alt={`${BRAND.fullName} logo`}
                style={{ height: 48, width: 48, objectFit: 'contain' }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                    fontSize: '20px',
                    letterSpacing: '0.12em',
                    color: BRAND.navy,
                    lineHeight: 1.05,
                  }}
                >
                  {BRAND.shortName}
                </div>
                <div
                  style={{
                    fontSize: '8px',
                    letterSpacing: '0.28em',
                    color: BRAND.primary,
                    textTransform: 'uppercase',
                    marginTop: 3,
                    fontWeight: 600,
                  }}
                >
                  {BRAND.suffix}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '8px', letterSpacing: '0.3em', color: '#64748b', textTransform: 'uppercase' }}>
                Certificate No.
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: BRAND.navySoft, marginTop: 2 }}>
                {certificate?.cert_number || '—'}
              </div>
            </div>
          </div>

          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)', marginBottom: '4%' }} />

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '2%' }}>
              This is to certify that
            </div>
            <div style={{ fontSize: '26px', color: BRAND.navy, fontWeight: 700, marginBottom: '2.5%' }}>
              {studentName}
            </div>
            <div style={{ width: 52, height: 3, borderRadius: 999, background: BRAND.gradientH, marginBottom: '2.5%' }} />
            <div style={{ fontSize: '10px', color: '#475569', maxWidth: '62%', lineHeight: 1.7, marginBottom: '2%' }}>
              has successfully completed the internship program and demonstrated exceptional skills and dedication in the domain of
            </div>
            <div style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '0.18em', color: BRAND.primary, textTransform: 'uppercase' }}>
              {domain}
            </div>
          </div>

          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #cbd8eb, transparent)', margin: '4% 0 3%' }} />

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              {verifyUrl && <QRCodeSVG value={verifyUrl} size={64} level="H" fgColor={BRAND.navy} />}
              <div style={{ fontSize: '6px', letterSpacing: '0.18em', color: '#64748b', textTransform: 'uppercase' }}>
                Scan to Verify
              </div>
            </div>
            <div style={{ textAlign: 'center', minWidth: 160 }}>
              <div
                style={{
                  height: 52,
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
                    height: 48,
                    width: 'auto',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </div>
              <div style={{ fontSize: '8px', letterSpacing: '0.2em', color: '#64748b', textTransform: 'uppercase' }}>
                Authorized By
              </div>
              <div style={{ fontSize: '12px', color: BRAND.navy, fontWeight: 600 }}>
                {BRAND.signerTitle}
              </div>
            </div>
          </div>
        </div>

        <div style={{ height: 4, background: BRAND.gradientH, flexShrink: 0 }} />
      </div>
    );
  }
);

export default InternshipCertificate;

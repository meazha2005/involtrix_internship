export const BRAND = {
  shortName: 'INVOLTRIX',
  suffix: 'TECHNOLOGY',
  name: 'INVOLTRIX TECHNOLOGY',
  fullName: 'Involtrix Technology',
  tagline: 'Precision Hardware & Software Engineering',
  certTagline: 'Empowering Future Innovators',
  portalDomain: 'internship.involtrix.com',
  portalUrl: 'https://internship.involtrix.com',
  websiteUrl: 'https://involtrix.com',
  email: 'involtrixtechnology@gmail.com',
  phone: '+91 9486310312',
  mentorName: 'Involtrix Mentor',
  signerTitle: 'Involtrix Technology Founder',
  codePrefix: 'INV',
  feeAmount: 499,
  referralDiscount: 30,
  maxReferrals: 5,
  // Sampled directly from the Involtrix Technology logo
  primary: '#0264E2',
  navy: '#031430',
  navySoft: '#0F2547',
  cyan: '#06F2FF',
  sky: '#00AFFF',
  indigo: '#662CF9',
  violet: '#7905C2',
  gradient: 'linear-gradient(135deg, #06F2FF 0%, #00AFFF 26%, #0264E2 56%, #662CF9 82%, #7905C2 100%)',
  gradientH: 'linear-gradient(90deg, #06F2FF 0%, #00AFFF 30%, #0264E2 60%, #662CF9 85%, #7905C2 100%)',
  gradientText: 'linear-gradient(95deg, #06F2FF 0%, #00AFFF 35%, #0264E2 68%, #662CF9 100%)',
  logoMark: '/images/involtrix-mark.png',
  logoFull: '/images/involtrix-logo.jpg',
  signature: '/images/involtrix-signature.png',
} as const;

export const STUDENT_COOKIE_NAME = 'involtrix_student_session';
export const ADMIN_COOKIE_NAME = 'involtrix_admin_session';

// Cyclic Involtrix spectrum colors for dynamically created domains
const DOMAIN_PALETTE = ['#0264E2', '#00AFFF', '#662CF9', '#7905C2', '#0EA5E9', '#4F46E5'];

export function getDomainColor(domainName: string): string {
  if (!domainName) return BRAND.primary;
  let hash = 0;
  for (let i = 0; i < domainName.length; i++) {
    hash = domainName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return DOMAIN_PALETTE[Math.abs(hash) % DOMAIN_PALETTE.length];
}

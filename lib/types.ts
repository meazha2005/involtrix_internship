export type Domain = string;
export type TaskStatus = 'pending' | 'submitted' | 'accepted' | 'rejected';
export type CertificateStatus = 'locked' | 'payment_pending' | 'under_review' | 'issued';
export type StudentStatus = 'active' | 'blocked';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin';
  content: string;
  timestamp: string;
  attachment?: { name: string; url: string };
  is_read?: number;
}

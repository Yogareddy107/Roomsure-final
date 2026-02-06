
export interface RoomType {
  id: string;
  name: string;
  price: number;
  tokenAmount: number;
  totalBeds: number;
  availableBeds: number;
}

export type UserRole = 'user' | 'owner' | 'admin';

export interface UserIntent {
  lookingFor: 'Boys PG' | 'Girls PG' | 'Co-living' | 'Hostel' | 'Any';
  preferredCity: string;
  preferredArea: string;
  moveInMonth: string;
  budgetRange: string;
}

export interface Review {
  id: string;
  listingId: string;
  listingTitle: string;
  userId: string;
  userName?: string;
  rating: number;
  comment: string;
  date: string; // ISO string
  ownerReply?: string;
  ai_status?: 'clear' | 'suspicious' | 'flagged';
  moderation_note?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  phone_number?: string;
  whatsapp_number?: string;
  intent?: UserIntent;
  trust_score?: number;
  account_status?: 'Active' | 'Restricted' | 'Suspended';
  is_google_linked?: boolean;
  fraud_risk_score?: number; // 0-100
  behavior_flags?: string[];
}

export interface Listing {
  id: string;
  ownerId: string;
  title: string;
  type: 'PG' | 'Hostel' | 'Co-living';
  location: string;
  city: string;
  area: string;
  pincode?: string;
  mapsUrl?: string;
  gender: 'Male' | 'Female' | 'Unisex';
  sharing: 'Single' | 'Shared';
  price: number;
  rating: number;
  images: string[];
  videos?: string[];
  testimonialVideos?: string[];
  description: string;
  amenities: string[];
  coordinates: { lat: number; lng: number };
  houseRules?: string[];
  roomTypes?: RoomType[];
  isVerified?: boolean;
  trust_score?: number;
  ai_summary?: string;
  isActive?: boolean;
}

export interface Booking {
  id: string;
  listingId: string;
  roomId: string;
  userId: string;
  userName: string;
  userPhone?: string;
  amount: number;
  status: BookingStatus;
  date: string;
  visitDate?: string;
  visitTime?: string;
  visitStatus?: 'Requested' | 'Completed' | 'No-show' | 'Cancelled';
  bedReady?: boolean;
  paymentStatus?: 'Pending' | 'Captured' | 'Failed' | 'Refunded';
}

export type BookingStatus = 'IDLE' | 'VISIT_REQUESTED' | 'TOKEN_PAID' | 'MOVE_IN_CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'visit' | 'system' | 'payout' | 'review';
  isRead: boolean;
  date: string;
  channels?: ('email' | 'whatsapp' | 'app')[];
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  status: 'Open' | 'Closed' | 'Pending';
  date: string;
  urgency: 'Low' | 'Medium' | 'High';
}

export type AspectRatio = '16:9' | '9:16' | '1:1';
export type ImageSize = '1K' | '2K' | '4K';

export interface GroundingChunk {
  web?: { uri: string; title: string };
  maps?: { uri: string; title: string };
}

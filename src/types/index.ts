export interface User {
  id: string;
  email: string;
  role: 'buyer' | 'seller' | 'admin' | 'technician';
  seller_type?: 'individual' | 'wholesaler' | 'garage';
  first_name: string;
  last_name: string;
  phone: string;
  national_id?: string;
  is_verified: boolean;
  rating?: number;
  review_count?: number;
  auto_approval?: boolean;
  subscription_status?: 'trial' | 'active' | 'inactive';
  created_at: Date;
  last_login?: Date;
  two_factor_enabled: boolean;
}

export interface Review {
  id: number;
  rating: number;
  comment?: string;
  created_at: string;
  buyer: User;
}

export type Activity = {
  id: number;
  type: string;
  message: string;
  created_at: Date;
};


// Aligned with bikebid-be Rails backend (Bike model)
export type BikeType =
  | 'scooter'
  | 'commuter'
  | 'cruiser'
  | 'sports'
  | 'adventure'
  | 'electric'
  | 'cafe_racer'
  | 'offroad';

export type FuelType = 'petrol' | 'electric' | 'hybrid';

export interface Bike {
  id: string;
  sellerId: string;
  seller: User;
  make: string;          // e.g. Royal Enfield, Honda, Ola
  model: string;         // e.g. Classic 350, S1 Pro
  year: number;
  vin: string;           // chassis / frame number
  mileage: number;       // km on odometer
  engine_cc: number;     // 0 for EV
  bike_type: BikeType;
  fuel_type: FuelType;
  transmission: 'manual' | 'automatic' | 'cvt' | 'na'; // 'na' for EV
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  startingPrice: number;
  reservePrice?: number;
  images: string[];
  description: string;
  location: string;
  status: 'upcoming' | 'active' | 'pending' | 'closing' | 'sold';
  auctionDuration: '1h' | '24h' | '3d' | '7d';
  startTime: Date;
  endTime: Date;
  currentBid: number;
  bids_count: number;
  is_liked: boolean;
  likes_count: number;
  inspectionRequired: boolean;
  inspectionReport?: InspectionReport;
  createdAt: Date;
  isBundle?: boolean;
  bundleItems?: Bike[];
}

interface BikeQuestion {
  id: number;
  content: string;
  answer: string | null;
  created_at: string;
  user: User;
}

export interface Technician {
  id: string | number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: string;
  seller_type?: string;
  is_verified?: boolean;
  rating?: number;
  review_count?: number;
  auto_approval?: boolean;
  subscription_status?: string;
  last_login?: string;
  two_factor_enabled?: boolean;
  confirmed_at?: string;
  created_at?: string;
  updated_at?: string;
  profile_photo_url?: string;
  national_identity_url?: string;
  technician_status?: string;
}

export interface Inspection {
  id: string | number;
  inspection_number: string;
  status: string;
  bike: Bike;
  technician: Technician;
  date: string;
  location: string;
}

export interface Address {
  id?: number;
  street_address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postcode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  full_address?: string | null;
  addressable_type?: string | null;
  addressable_id?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Inspection {
  id: number;
  inspection_number: string;
  location?: string | null;
  bike_make: string;
  bike_model: string;
  bike_year: number;
  vin: string;
  mileage: number;

  engine: string;
  transmission: string;
  suspension: string;
  brakes: string;
  ac: string;
  electronics: string;
  tyres: string;
  glass: string;
  paint_quality: string;
  interior_cleanliness: string;
  accident_history: string;
  modifications: string;
  technician_notes?: string | null;

  schedule_date?: string | null;  
  complete_date?: string | null;  
  is_checked: boolean;
  created_at: string;      
  updated_at: string;      
  accident_diagram?: string | null; 

  technician: User;
  bike: Bike;
}

export interface Bid {
  id: string;
  bike_id: string;
  user_id: string;
  user: User;
  amount: number;
  bid_status: Date;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  lockedAmount: number;
  transactions: Transaction[];
  pendingDeposits: PendingDeposit[];
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'bid_lock' | 'bid_unlock' | 'payment' | 'refund';
  amount: number;
  description: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
  relatedBikeId?: string;
}

export interface PendingDeposit {
  id: string;
  amount: number;
  paymentMethod: string;
  proofDocument?: string;
  timestamp: Date;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
}

export interface InspectionReport {
  id: string;
  bikeId: string;
  technicianId: string;
  technician: User;
  scheduledDate: Date;
  completedDate?: Date;
  location: string;
  vinVerification: boolean;
  exteriorCondition: string;
  interiorCondition: string;
  engineCondition: string;
  modifications: string[];
  diagrams: string[];
  overallRating: number;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface Question {
  id: string;
  bikeId: string;
  buyerId: string;
  buyer: User;
  question: string;
  answer?: string;
  answeredBy?: string;
  timestamp: Date;
  isModerated: boolean;
  isPublic: boolean;
}

export interface Review {
  id: string;
  sellerId: string;
  buyerId: string;
  buyer: User;
  bikeId: string;
  rating: number;
  comment: string;
  timestamp: Date;
  isVerified: boolean;
}

export interface Dispute {
  id: string;
  bikeId: string;
  buyerId: string;
  sellerId: string;
  reason: string;
  description: string;
  evidence: string[];
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  createdAt: Date;
  resolvedAt?: Date;
  adminId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'bid_placed' | 'outbid' | 'auction_ending' | 'auction_won' | 'payment_due' | 'inspection_scheduled' | 'status_change';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  bikeId?: string;
  bidId?: string;
  actionUrl?: string;
}

export interface AppSettings {
  minDeposit: number;
  commissionRates: {
    individual: { buyer: number; seller: number };
    wholesaler: { buyer: number; seller: number };
    garage: { buyer: number; seller: number };
  };
  subscriptionPrice: number;
  autoApprovalThreshold: { reviews: number; rating: number };
  paymentDeadline: number; // hours
  gracePeriod: number; // hours
  antiSnipingExtension: number; // minutes
}

export interface PasswordChangePayload {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

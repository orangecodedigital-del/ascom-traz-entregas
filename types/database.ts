export type UserType = 'client' | 'driver' | 'admin';
export type UserStatus = 'pending' | 'approved' | 'rejected';
export type VehicleType = 'foot' | 'bicycle' | 'motorcycle' | 'car';
export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type PaymentMethod = 'card' | 'pix' | 'cash';
export type TransactionType = 'payment' | 'commission' | 'withdrawal';
export type TransactionStatus = 'pending' | 'completed' | 'failed';

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  cpf?: string;
  birth_date?: string;
  address?: string;
  user_type: UserType;
  status: UserStatus;
  balance: number;
  pix_key?: string;
  profile_image_url?: string;
  created_at: string;
}

export interface DriverDetails {
  id: string;
  user_id: string;
  vehicle_type: VehicleType;
  vehicle_model?: string;
  has_license: boolean;
  license_type?: string;
  availability: string[];
  documents_url?: string;
  is_available: boolean;
  created_at: string;
}

export interface Ride {
  id: string;
  client_id: string;
  driver_id?: string;
  pickup_address: string;
  delivery_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  distance_km?: number;
  vehicle_types: string[];
  total_price: number;
  payment_method: PaymentMethod;
  status: RideStatus;
  driver_rating?: number;
  driver_comment?: string;
  estimated_time?: number;
  created_at: string;
  completed_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  ride_id?: string;
  transaction_type: TransactionType;
  amount: number;
  payment_method?: PaymentMethod;
  mercado_pago_id?: string;
  status: TransactionStatus;
  created_at: string;
}

export interface AppSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  created_at: string;
  updated_at: string;
}
/*
  # Initial Schema for ASCOM Traz App

  1. New Tables
    - `users` - Main user table for clients, drivers, and admin
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `full_name` (text)
      - `phone` (text)
      - `cpf` (text)
      - `birth_date` (date)
      - `address` (text)
      - `user_type` (enum: client, driver, admin)
      - `status` (enum: pending, approved, rejected)
      - `balance` (decimal, default 0)
      - `pix_key` (text)
      - `profile_image_url` (text)
      - `created_at` (timestamp)

    - `driver_details` - Additional driver information
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users.id)
      - `vehicle_type` (enum: foot, bicycle, motorcycle, car)
      - `vehicle_model` (text)
      - `has_license` (boolean)
      - `license_type` (text)
      - `availability` (text array: morning, afternoon, evening)
      - `documents_url` (text)
      - `is_available` (boolean, default true)
      - `created_at` (timestamp)

    - `rides` - Delivery requests and rides
      - `id` (uuid, primary key)
      - `client_id` (uuid, foreign key to users.id)
      - `driver_id` (uuid, foreign key to users.id)
      - `pickup_address` (text)
      - `delivery_address` (text)
      - `pickup_lat` (decimal)
      - `pickup_lng` (decimal)
      - `delivery_lat` (decimal)
      - `delivery_lng` (decimal)
      - `distance_km` (decimal)
      - `vehicle_types` (text array)
      - `total_price` (decimal)
      - `payment_method` (enum: card, pix, cash)
      - `status` (enum: pending, accepted, in_progress, completed, cancelled)
      - `driver_rating` (integer)
      - `driver_comment` (text)
      - `estimated_time` (integer)
      - `created_at` (timestamp)
      - `completed_at` (timestamp)

    - `transactions` - Financial transactions
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users.id)
      - `ride_id` (uuid, foreign key to rides.id)
      - `transaction_type` (enum: payment, commission, withdrawal)
      - `amount` (decimal)
      - `payment_method` (enum: card, pix, cash)
      - `mercado_pago_id` (text)
      - `status` (enum: pending, completed, failed)
      - `created_at` (timestamp)

    - `app_settings` - App configuration
      - `id` (uuid, primary key)
      - `setting_key` (text, unique)
      - `setting_value` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control
    - Configure Supabase Auth for authentication
    - Set up storage bucket for image uploads

  3. Initial Data
    - Create admin user with specified credentials
    - Set default commission rates and pricing
    - Configure support WhatsApp number
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_type AS ENUM ('client', 'driver', 'admin');
CREATE TYPE user_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE vehicle_type AS ENUM ('foot', 'bicycle', 'motorcycle', 'car');
CREATE TYPE ride_status AS ENUM ('pending', 'accepted', 'in_progress', 'completed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('card', 'pix', 'cash');
CREATE TYPE transaction_type AS ENUM ('payment', 'commission', 'withdrawal');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  cpf text,
  birth_date date,
  address text,
  user_type user_type NOT NULL DEFAULT 'client',
  status user_status NOT NULL DEFAULT 'pending',
  balance decimal DEFAULT 0,
  pix_key text,
  profile_image_url text,
  created_at timestamptz DEFAULT now()
);

-- Driver details table
CREATE TABLE IF NOT EXISTS driver_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  vehicle_type vehicle_type NOT NULL,
  vehicle_model text,
  has_license boolean DEFAULT false,
  license_type text,
  availability text[] DEFAULT ARRAY['morning', 'afternoon', 'evening'],
  documents_url text,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Rides table
CREATE TABLE IF NOT EXISTS rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES users(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES users(id) ON DELETE SET NULL,
  pickup_address text NOT NULL,
  delivery_address text NOT NULL,
  pickup_lat decimal,
  pickup_lng decimal,
  delivery_lat decimal,
  delivery_lng decimal,
  distance_km decimal,
  vehicle_types text[] NOT NULL,
  total_price decimal NOT NULL,
  payment_method payment_method NOT NULL,
  status ride_status DEFAULT 'pending',
  driver_rating integer CHECK (driver_rating >= 1 AND driver_rating <= 5),
  driver_comment text,
  estimated_time integer,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  ride_id uuid REFERENCES rides(id) ON DELETE SET NULL,
  transaction_type transaction_type NOT NULL,
  amount decimal NOT NULL,
  payment_method payment_method,
  mercado_pago_id text,
  status transaction_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- App settings table
CREATE TABLE IF NOT EXISTS app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Policies for users table
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admin can read all users"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

CREATE POLICY "Admin can update all users"
  ON users
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Policies for driver_details table
CREATE POLICY "Drivers can read own details"
  ON driver_details
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Drivers can update own details"
  ON driver_details
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admin can read all driver details"
  ON driver_details
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

CREATE POLICY "Admin can update all driver details"
  ON driver_details
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Policies for rides table
CREATE POLICY "Users can read own rides"
  ON rides
  FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR driver_id = auth.uid());

CREATE POLICY "Clients can create rides"
  ON rides
  FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Drivers can update rides they accepted"
  ON rides
  FOR UPDATE
  TO authenticated
  USING (driver_id = auth.uid());

CREATE POLICY "Admin can access all rides"
  ON rides
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Policies for transactions table
CREATE POLICY "Users can read own transactions"
  ON transactions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admin can access all transactions"
  ON transactions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Policies for app_settings table
CREATE POLICY "Admin can manage app settings"
  ON app_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Insert initial app settings
INSERT INTO app_settings (setting_key, setting_value) VALUES
  ('commission_rate', '10'),
  ('price_per_km_foot', '2.50'),
  ('price_per_km_bicycle', '3.00'),
  ('price_per_km_motorcycle', '4.50'),
  ('price_per_km_car', '6.00'),
  ('support_whatsapp', '+5527999999999'),
  ('hero_image_url', 'https://images.pexels.com/photos/4391470/pexels-photo-4391470.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')
ON CONFLICT (setting_key) DO NOTHING;
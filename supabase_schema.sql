-- Profiles table to manage user roles and access
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  email TEXT,
  role TEXT DEFAULT 'customer',
  login_count INTEGER DEFAULT 0,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Estimates table
CREATE TABLE IF NOT EXISTS estimates (
  id BIGSERIAL PRIMARY KEY,
  customer_name TEXT,
  customer_address TEXT,
  roof_pitch TEXT,
  base_total NUMERIC,
  grand_total NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Measurements table
CREATE TABLE IF NOT EXISTS measurements (
  id BIGSERIAL PRIMARY KEY,
  estimate_id BIGINT REFERENCES estimates(id) ON DELETE CASCADE,
  ridge_length TEXT,
  valley_length TEXT,
  eave_length TEXT,
  rake_length TEXT,
  hip_length TEXT,
  flashing_length TEXT,
  step_flashing_length TEXT,
  transition_length TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Optional Upgrades table
CREATE TABLE IF NOT EXISTS optional_upgrades (
  id BIGSERIAL PRIMARY KEY,
  estimate_id BIGINT REFERENCES estimates(id) ON DELETE CASCADE,
  option_title TEXT,
  option_price NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

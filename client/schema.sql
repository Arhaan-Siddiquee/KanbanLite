CREATE TABLE accounts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text UNIQUE NOT NULL,
 password_hash text NOT NULL,
 boards jsonb,
 revision integer NOT NULL DEFAULT 0
);
CREATE TABLE sessions (
 digest text PRIMARY KEY,
 account uuid NOT NULL REFERENCES accounts ON DELETE CASCADE,
 expires timestamptz NOT NULL DEFAULT now()+interval '30 days'
);
CREATE TABLE attempts (
 bucket text PRIMARY KEY,
 hits int DEFAULT 1,
 expires timestamptz DEFAULT now()+interval '10 minutes'
);

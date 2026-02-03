-- Create enum types for status tracking
CREATE TYPE trend_status AS ENUM ('detected', 'approved', 'blocked', 'launched');
CREATE TYPE launch_status AS ENUM ('pending', 'approved', 'deployed', 'failed');
CREATE TYPE chain_type AS ENUM ('base', 'solana');
CREATE TYPE deploy_mode AS ENUM ('devnet', 'mixed', 'mainnet');

-- Trends table
CREATE TABLE public.trends (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  keyword TEXT NOT NULL,
  score DECIMAL(5,2) NOT NULL DEFAULT 0,
  sentiment TEXT NOT NULL DEFAULT 'neutral',
  velocity DECIMAL(5,2) NOT NULL DEFAULT 0,
  risk_status TEXT NOT NULL DEFAULT 'low',
  status trend_status NOT NULL DEFAULT 'detected',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Launch plans table
CREATE TABLE public.launch_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trend_id UUID REFERENCES public.trends(id) ON DELETE SET NULL,
  token_name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  chain chain_type NOT NULL DEFAULT 'base',
  supply BIGINT NOT NULL DEFAULT 1000000000,
  marketing_style TEXT,
  image_url TEXT,
  status launch_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Launch results table
CREATE TABLE public.launch_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  launch_plan_id UUID REFERENCES public.launch_plans(id) ON DELETE CASCADE,
  token_address TEXT,
  chain chain_type NOT NULL,
  performance_score DECIMAL(5,2) DEFAULT 0,
  engagement_score DECIMAL(5,2) DEFAULT 0,
  launched_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Agent states table
CREATE TABLE public.agent_states (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_name TEXT NOT NULL UNIQUE,
  enabled BOOLEAN NOT NULL DEFAULT true,
  last_active TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- System settings table
CREATE TABLE public.system_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  daily_launch_limit INTEGER NOT NULL DEFAULT 5,
  risk_blacklist TEXT[] DEFAULT ARRAY[]::TEXT[],
  deploy_mode deploy_mode NOT NULL DEFAULT 'devnet',
  system_status TEXT NOT NULL DEFAULT 'paused',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- AI learned preferences table
CREATE TABLE public.ai_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  preference_key TEXT NOT NULL UNIQUE,
  preference_value TEXT NOT NULL,
  confidence DECIMAL(5,2) DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Token media/branding gallery
CREATE TABLE public.token_media (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  launch_plan_id UUID REFERENCES public.launch_plans(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT DEFAULT 'mascot',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launch_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launch_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_media ENABLE ROW LEVEL SECURITY;

-- Create public read policies (admin dashboard - will add auth later)
CREATE POLICY "Allow public read on trends" ON public.trends FOR SELECT USING (true);
CREATE POLICY "Allow public insert on trends" ON public.trends FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on trends" ON public.trends FOR UPDATE USING (true);

CREATE POLICY "Allow public read on launch_plans" ON public.launch_plans FOR SELECT USING (true);
CREATE POLICY "Allow public insert on launch_plans" ON public.launch_plans FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on launch_plans" ON public.launch_plans FOR UPDATE USING (true);

CREATE POLICY "Allow public read on launch_results" ON public.launch_results FOR SELECT USING (true);
CREATE POLICY "Allow public insert on launch_results" ON public.launch_results FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read on agent_states" ON public.agent_states FOR SELECT USING (true);
CREATE POLICY "Allow public update on agent_states" ON public.agent_states FOR UPDATE USING (true);
CREATE POLICY "Allow public insert on agent_states" ON public.agent_states FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read on system_settings" ON public.system_settings FOR SELECT USING (true);
CREATE POLICY "Allow public update on system_settings" ON public.system_settings FOR UPDATE USING (true);
CREATE POLICY "Allow public insert on system_settings" ON public.system_settings FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read on ai_preferences" ON public.ai_preferences FOR SELECT USING (true);
CREATE POLICY "Allow public insert on ai_preferences" ON public.ai_preferences FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read on token_media" ON public.token_media FOR SELECT USING (true);
CREATE POLICY "Allow public insert on token_media" ON public.token_media FOR INSERT WITH CHECK (true);

-- Insert default agent states
INSERT INTO public.agent_states (agent_name, enabled) VALUES
  ('Trend Scout', true),
  ('Risk Guardian', true),
  ('Strategy AI', true),
  ('Token Smith', true),
  ('Hype Engine', true),
  ('Learning Engine', true);

-- Insert default system settings
INSERT INTO public.system_settings (daily_launch_limit, deploy_mode, system_status) VALUES (5, 'devnet', 'paused');

-- Insert sample AI preferences
INSERT INTO public.ai_preferences (preference_key, preference_value, confidence) VALUES
  ('preferred_chain', 'base', 72.5),
  ('best_meme_category', 'animals', 85.0),
  ('optimal_launch_time', '14:00 UTC', 68.0);

-- Insert sample trends
INSERT INTO public.trends (keyword, score, sentiment, velocity, risk_status, status) VALUES
  ('$PEPE2', 87.5, 'bullish', 45.2, 'low', 'detected'),
  ('AI Agents', 92.3, 'very bullish', 78.1, 'low', 'approved'),
  ('Solana Dogs', 65.8, 'neutral', 23.4, 'medium', 'detected'),
  ('Base Memes', 71.2, 'bullish', 34.7, 'low', 'detected');
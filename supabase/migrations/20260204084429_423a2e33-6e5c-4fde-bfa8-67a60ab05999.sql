-- Create function for updating timestamps first
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger for profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Profiles RLS policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Drop existing permissive policies and create authenticated-only policies
-- Agent States
DROP POLICY IF EXISTS "Allow public read on agent_states" ON public.agent_states;
DROP POLICY IF EXISTS "Allow public insert on agent_states" ON public.agent_states;
DROP POLICY IF EXISTS "Allow public update on agent_states" ON public.agent_states;

CREATE POLICY "Authenticated users can read agent_states"
ON public.agent_states FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert agent_states"
ON public.agent_states FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update agent_states"
ON public.agent_states FOR UPDATE TO authenticated USING (true);

-- Trends
DROP POLICY IF EXISTS "Allow public read on trends" ON public.trends;
DROP POLICY IF EXISTS "Allow public insert on trends" ON public.trends;
DROP POLICY IF EXISTS "Allow public update on trends" ON public.trends;

CREATE POLICY "Authenticated users can read trends"
ON public.trends FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert trends"
ON public.trends FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update trends"
ON public.trends FOR UPDATE TO authenticated USING (true);

-- Launch Plans
DROP POLICY IF EXISTS "Allow public read on launch_plans" ON public.launch_plans;
DROP POLICY IF EXISTS "Allow public insert on launch_plans" ON public.launch_plans;
DROP POLICY IF EXISTS "Allow public update on launch_plans" ON public.launch_plans;

CREATE POLICY "Authenticated users can read launch_plans"
ON public.launch_plans FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert launch_plans"
ON public.launch_plans FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update launch_plans"
ON public.launch_plans FOR UPDATE TO authenticated USING (true);

-- Launch Results
DROP POLICY IF EXISTS "Allow public read on launch_results" ON public.launch_results;
DROP POLICY IF EXISTS "Allow public insert on launch_results" ON public.launch_results;

CREATE POLICY "Authenticated users can read launch_results"
ON public.launch_results FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert launch_results"
ON public.launch_results FOR INSERT TO authenticated WITH CHECK (true);

-- System Settings
DROP POLICY IF EXISTS "Allow public read on system_settings" ON public.system_settings;
DROP POLICY IF EXISTS "Allow public insert on system_settings" ON public.system_settings;
DROP POLICY IF EXISTS "Allow public update on system_settings" ON public.system_settings;

CREATE POLICY "Authenticated users can read system_settings"
ON public.system_settings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert system_settings"
ON public.system_settings FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update system_settings"
ON public.system_settings FOR UPDATE TO authenticated USING (true);

-- AI Preferences
DROP POLICY IF EXISTS "Allow public read on ai_preferences" ON public.ai_preferences;
DROP POLICY IF EXISTS "Allow public insert on ai_preferences" ON public.ai_preferences;

CREATE POLICY "Authenticated users can read ai_preferences"
ON public.ai_preferences FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert ai_preferences"
ON public.ai_preferences FOR INSERT TO authenticated WITH CHECK (true);

-- Token Media
DROP POLICY IF EXISTS "Allow public read on token_media" ON public.token_media;
DROP POLICY IF EXISTS "Allow public insert on token_media" ON public.token_media;

CREATE POLICY "Authenticated users can read token_media"
ON public.token_media FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert token_media"
ON public.token_media FOR INSERT TO authenticated WITH CHECK (true);
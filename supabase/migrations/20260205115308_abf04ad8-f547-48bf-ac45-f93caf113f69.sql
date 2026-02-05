-- Fix trends table: restrict INSERT and UPDATE to admins only
-- Keep SELECT for all authenticated users (read-only access)

-- Drop overly permissive INSERT and UPDATE policies
DROP POLICY IF EXISTS "Authenticated users can insert trends" ON public.trends;
DROP POLICY IF EXISTS "Authenticated users can update trends" ON public.trends;

-- Create admin-only INSERT policy
CREATE POLICY "Only admins can insert trends" 
ON public.trends 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Create admin-only UPDATE policy  
CREATE POLICY "Only admins can update trends" 
ON public.trends 
FOR UPDATE 
TO authenticated
USING (public.is_admin(auth.uid()));

-- Fix agent_states table: restrict INSERT and UPDATE to admins only
DROP POLICY IF EXISTS "Authenticated users can insert agent_states" ON public.agent_states;
DROP POLICY IF EXISTS "Authenticated users can update agent_states" ON public.agent_states;

CREATE POLICY "Only admins can insert agent_states" 
ON public.agent_states 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update agent_states" 
ON public.agent_states 
FOR UPDATE 
TO authenticated
USING (public.is_admin(auth.uid()));

-- Fix launch_plans table: restrict INSERT and UPDATE to admins only
DROP POLICY IF EXISTS "Authenticated users can insert launch_plans" ON public.launch_plans;
DROP POLICY IF EXISTS "Authenticated users can update launch_plans" ON public.launch_plans;

CREATE POLICY "Only admins can insert launch_plans" 
ON public.launch_plans 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update launch_plans" 
ON public.launch_plans 
FOR UPDATE 
TO authenticated
USING (public.is_admin(auth.uid()));

-- Fix ai_preferences table: restrict INSERT to admins only
DROP POLICY IF EXISTS "Authenticated users can insert ai_preferences" ON public.ai_preferences;

CREATE POLICY "Only admins can insert ai_preferences" 
ON public.ai_preferences 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Fix launch_results table: restrict INSERT to admins only
DROP POLICY IF EXISTS "Authenticated users can insert launch_results" ON public.launch_results;

CREATE POLICY "Only admins can insert launch_results" 
ON public.launch_results 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Fix token_media table: restrict INSERT to admins only
DROP POLICY IF EXISTS "Authenticated users can insert token_media" ON public.token_media;

CREATE POLICY "Only admins can insert token_media" 
ON public.token_media 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Fix system_settings table: restrict INSERT to admins only
DROP POLICY IF EXISTS "Authenticated users can insert system_settings" ON public.system_settings;

CREATE POLICY "Only admins can insert system_settings" 
ON public.system_settings 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- Update update_updated_at_column function to have fixed search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;
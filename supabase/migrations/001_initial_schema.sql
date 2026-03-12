-- Resume Builder - Initial Schema
-- Run this in Supabase SQL Editor after creating your project

-- Templates table (seed data)
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('free', 'paid')),
  layout_config JSONB NOT NULL,
  section_order JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES templates(id),
  title VARCHAR(200) DEFAULT 'Untitled Resume',
  content JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_updated_at ON resumes(updated_at DESC);

-- Seed templates (IDs must match backend static IDs so resume create works)
INSERT INTO templates (id, name, slug, type, layout_config, section_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'Modern',
  'modern',
  'free',
  '{"layout": "single-column", "accent": "left-bar"}'::jsonb,
  '["personal_info", "summary", "work_experience", "education", "skills"]'::jsonb
),
(
  '22222222-2222-2222-2222-222222222222',
  'Classic',
  'classic',
  'free',
  '{"layout": "two-column", "left": ["personal_info", "skills"], "right": ["summary", "work_experience", "education", "projects", "certifications"]}'::jsonb,
  '["personal_info", "skills", "summary", "work_experience", "education", "projects", "certifications"]'::jsonb
),
(
  '33333333-3333-3333-3333-333333333333',
  'Pro',
  'pro',
  'paid',
  '{"layout": "creative", "style": "premium"}'::jsonb,
  '["personal_info", "summary", "work_experience", "education", "projects", "certifications", "skills"]'::jsonb
)
ON CONFLICT (slug) DO NOTHING;

-- Run this ONLY if you already ran 001_initial_schema before it used fixed template IDs.
-- This updates template IDs to match the backend (11111111..., 22222222..., 33333333...)
-- so that resume creation works with the database.

DO $$
DECLARE
  old_modern UUID;
  old_classic UUID;
  old_pro UUID;
BEGIN
  SELECT id INTO old_modern FROM templates WHERE slug = 'modern' LIMIT 1;
  SELECT id INTO old_classic FROM templates WHERE slug = 'classic' LIMIT 1;
  SELECT id INTO old_pro FROM templates WHERE slug = 'pro' LIMIT 1;

  IF old_modern IS NOT NULL AND old_modern <> '11111111-1111-1111-1111-111111111111'::UUID THEN
    ALTER TABLE resumes DROP CONSTRAINT IF EXISTS resumes_template_id_fkey;
    UPDATE resumes SET template_id = '11111111-1111-1111-1111-111111111111'::UUID WHERE template_id = old_modern;
    UPDATE resumes SET template_id = '22222222-2222-2222-2222-222222222222'::UUID WHERE template_id = old_classic;
    UPDATE resumes SET template_id = '33333333-3333-3333-3333-333333333333'::UUID WHERE template_id = old_pro;
    UPDATE templates SET id = '11111111-1111-1111-1111-111111111111'::UUID WHERE slug = 'modern';
    UPDATE templates SET id = '22222222-2222-2222-2222-222222222222'::UUID WHERE slug = 'classic';
    UPDATE templates SET id = '33333333-3333-3333-3333-333333333333'::UUID WHERE slug = 'pro';
    ALTER TABLE resumes ADD CONSTRAINT resumes_template_id_fkey
      FOREIGN KEY (template_id) REFERENCES templates(id);
  END IF;
END $$;

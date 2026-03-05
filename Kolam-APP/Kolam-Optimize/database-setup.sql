-- ============================================
-- KOLAMIST DATABASE SETUP
-- Copy this entire file and run in Supabase SQL Editor
-- ============================================

-- Create kolam_history table
CREATE TABLE kolam_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  kolam_type TEXT NOT NULL,
  field_values JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_engine TEXT NOT NULL CHECK (ai_engine IN ('mistral', 'gemini', 'python')),
  analysis_result JSONB
);

-- Create kolam_images table
CREATE TABLE kolam_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  kolam_history_id UUID NOT NULL REFERENCES kolam_history(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT NOT NULL CHECK (image_type IN ('source', 'refined', 'generated', 'variation')),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  storage_bucket TEXT DEFAULT 'kolam-images' NOT NULL,
  display_order INTEGER DEFAULT 0
);

-- Create indexes
CREATE INDEX idx_kolam_history_created_at ON kolam_history(created_at DESC);
CREATE INDEX idx_kolam_images_kolam_history_id ON kolam_images(kolam_history_id);

-- Enable Row Level Security
ALTER TABLE kolam_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE kolam_images ENABLE ROW LEVEL SECURITY;

-- Create public access policies
CREATE POLICY "Allow all operations on kolam_history" ON kolam_history FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on kolam_images" ON kolam_images FOR ALL USING (true) WITH CHECK (true);

-- Storage bucket policies (run AFTER creating bucket in Storage)
CREATE POLICY "Allow all operations on storage" ON storage.objects FOR ALL USING (bucket_id = 'kolam-images') WITH CHECK (bucket_id = 'kolam-images');

-- ============================================
-- SETUP COMPLETE
-- Next steps:
-- 1. Go to Storage → Create bucket "kolam-images" (make it PUBLIC)
-- 2. Add credentials to .env:
--    VITE_SUPABASE_URL=your-url
--    VITE_SUPABASE_ANON_KEY=your-key
-- 3. Restart: npm run dev
-- ============================================

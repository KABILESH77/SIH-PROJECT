# Kolam History Feature - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Get Supabase Credentials
1. Go to https://supabase.com/dashboard
2. Create a new project (free tier is fine)
3. Go to Settings → API
4. Copy:
   - Project URL
   - Anon/Public key

### 2. Configure Environment
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env and add:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1...
```

### 3. Run Database Setup
In Supabase SQL Editor, paste and run:
```sql
-- Create table
CREATE TABLE kolam_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  kolam_type TEXT NOT NULL,
  field_values JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_image_url TEXT,
  result_image_url TEXT NOT NULL,
  ai_engine TEXT NOT NULL CHECK (ai_engine IN ('mistral', 'gemini', 'python')),
  analysis_result JSONB
);

-- Add indexes
CREATE INDEX idx_kolam_history_created_at ON kolam_history(created_at DESC);

-- Enable RLS
ALTER TABLE kolam_history ENABLE ROW LEVEL SECURITY;

-- Public policies (for demo - see SUPABASE_SETUP.md for production)
CREATE POLICY "Allow public read" ON kolam_history FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON kolam_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete" ON kolam_history FOR DELETE USING (true);
```

### 4. Create Storage Bucket
1. Go to Storage in Supabase
2. Create bucket: `kolam-images`
3. Make it **public**
4. Add policies (in bucket settings):

```sql
-- Upload policy
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'kolam-images');

-- Read policy
CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'kolam-images');

-- Delete policy
CREATE POLICY "Allow public deletes" ON storage.objects
  FOR DELETE USING (bucket_id = 'kolam-images');
```

### 5. Restart Dev Server
```bash
npm run dev
```

## 🎨 Using the History Feature

### Where to Find It
Look for the **purple circular button** in the **top-right corner** of the app:
```
┌─────────────────────────────────────┐
│  Kolam Perfect AI         📜 [📍]  │  ← History button here
└─────────────────────────────────────┘
```

### How It Works

1. **Generate a Kolam**
   - Upload an image
   - Click "Refine Kolam"
   - Fill in dynamic fields
   - Click "Generate Kolam"
   - ✅ **Automatically saved to history!**

2. **Open History**
   - Click the 📜 button in top-right
   - Sidebar slides in from right
   - See all your past kolams

3. **View Your Collection**
   ```
   ┌─────────────────────────┐
   │ 📜 Kolam History    [X] │
   ├─────────────────────────┤
   │  ┌────────┐             │
   │  │ [IMG]  │ 🔮 Mistral  │
   │  │        │ 2h ago      │
   │  │ Sikku  │ dots: 5x5   │
   │  └────────┘ [🗑️]        │
   │                         │
   │  ┌────────┐             │
   │  │ [IMG]  │ 🤖 Gemini   │
   │  │        │ 1d ago      │
   │  │ Mandala│ layers: 3   │
   │  └────────┘ [🗑️]        │
   └─────────────────────────┘
   ```

4. **Reload a Kolam**
   - Click any thumbnail
   - Sidebar closes
   - Kolam loads into workspace
   - Auto-scrolls to view it

5. **Delete Old Kolams**
   - Click 🗑️ delete button
   - Confirms before deleting
   - Removes from database and storage

## 🎯 What Gets Saved

Every generated kolam saves:
- ✅ Generated image (required)
- ✅ Source image (if uploaded)
- ✅ Kolam type (Sikku, Mandala, etc.)
- ✅ All field values you entered
- ✅ AI engine used (Mistral/Gemini/Python)
- ✅ Timestamp (for sorting)
- ✅ Analysis result (geometric data)

## 📊 What You'll See

### History Item Display
Each item shows:
- **Thumbnail** - Generated kolam image
- **AI Badge** - Which engine created it
  - 🔮 Mistral (pattern detection)
  - 🤖 Gemini (AI generation)
  - 🐍 Python (algorithmic)
- **Time** - Relative timestamp
  - "Just now" (< 1 min)
  - "5m ago" (< 1 hour)
  - "2h ago" (< 24 hours)
  - "3d ago" (< 7 days)
  - Full date (> 7 days)
- **Field Summary** - First 3 field values
- **Delete Button** - Remove from history

## 🔧 Troubleshooting

### History Button Doesn't Show
- Check `.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart dev server after adding env vars
- Check browser console for errors

### Kolams Not Saving
- Open browser console (F12)
- Generate a kolam
- Look for "💾 Saving kolam to history..." message
- If errors, check Supabase credentials
- Verify database table exists
- Verify storage bucket exists and is public

### Can't See History
- Check Supabase Table Editor → kolam_history
- Are there records?
- Check RLS policies (should allow SELECT)
- Check browser network tab for API errors

### Images Don't Load
- Check storage bucket is public
- Check bucket name is exactly `kolam-images`
- Test image URL directly in browser
- Verify storage policies allow SELECT

## 💡 Pro Tips

1. **Test with Small Image First**
   - Verify everything works
   - Check database record appears
   - Check images upload to storage

2. **Monitor Storage Usage**
   - Free tier: 1GB storage
   - Each kolam ~100-500KB
   - Can store thousands of kolams

3. **Clean Up Test Data**
   ```sql
   DELETE FROM kolam_history 
   WHERE created_at < NOW() - INTERVAL '1 day';
   ```

4. **Check Your Quota**
   - Supabase Dashboard → Settings → Usage
   - Monitor storage and database size

## 📱 Mobile Experience

The history sidebar is fully responsive:
- Swipe in from right edge
- Tap backdrop to close
- Touch-friendly buttons
- Optimized thumbnails

## 🔒 Security Note

**Current setup uses public policies for simplicity.**

For production:
1. Add Supabase Auth
2. Change RLS policies to user-specific
3. Add rate limiting
4. See SUPABASE_SETUP.md section "Security Notes"

## 📚 More Info

- Full setup guide: `SUPABASE_SETUP.md`
- Implementation details: `SUPABASE_INTEGRATION_SUMMARY.md`
- General docs: `README.md`
- Supabase docs: https://supabase.com/docs

## ✅ Success Checklist

- [ ] Supabase project created
- [ ] Environment variables added to .env
- [ ] Database table created
- [ ] Storage bucket created (kolam-images)
- [ ] Storage policies configured
- [ ] Dev server restarted
- [ ] History button visible (📜)
- [ ] Generated a test kolam
- [ ] Kolam saved to history
- [ ] Can open history sidebar
- [ ] Can reload kolam from history
- [ ] Can delete from history

Enjoy your kolam history feature! 🎨✨

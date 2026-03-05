# 🆓 Free Deployment Guide for Kolam-APP

This guide helps you deploy the Kolam-APP completely **FREE** without Docker or paid cloud services.

---

## 📋 Project Overview

| Component | Technology | Deployment Options |
|-----------|------------|-------------------|
| Frontend | React + Vite | GitHub Pages, Netlify, Vercel, Cloudflare Pages |
| Backend | Python Flask | Render, Railway, PythonAnywhere, Vercel (Serverless) |

---

## 🚀 Option 1: Netlify (Frontend) + Render (Backend) - RECOMMENDED

### Step 1: Deploy Backend to Render (Free Tier)

1. **Create a Render account**: https://render.com (sign up with GitHub)

2. **Prepare Backend for Render**:
   
   Create `render.yaml` in the project root:
   ```yaml
   services:
     - type: web
       name: kolam-backend
       env: python
       buildCommand: pip install -r backend-requirements.txt
       startCommand: cd backend && python app.py
       envVars:
         - key: PORT
           value: 5001
         - key: PYTHON_VERSION
           value: 3.11.0
   ```

3. **Create combined requirements file** (`backend-requirements.txt`):
   ```
   Flask==3.0.0
   Flask-CORS==4.0.0
   matplotlib==3.8.2
   numpy==1.26.2
   Werkzeug==3.0.1
   opencv-python-headless==4.9.0.80
   tensorflow-cpu>=2.15.0
   Pillow>=10.0.0
   requests>=2.31.0
   python-dotenv>=1.0.0
   gunicorn==21.2.0
   ```

4. **Update `backend/app.py`** - change the last lines:
   ```python
   if __name__ == '__main__':
       import os
       port = int(os.environ.get('PORT', 5001))
       app.run(debug=False, host='0.0.0.0', port=port, threaded=True)
   ```

5. **Deploy on Render**:
   - Go to Render Dashboard → New → Web Service
   - Connect your GitHub repository
   - Set:
     - **Build Command**: `pip install -r backend-requirements.txt`
     - **Start Command**: `gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT`
   - Add environment variables (GEMINI_API_KEY, MISTRAL_API_KEY if needed)
   - Click "Create Web Service"

6. **Note your backend URL**: `https://kolam-backend.onrender.com`

### Step 2: Deploy Frontend to Netlify (Free Tier)

1. **Create a Netlify account**: https://netlify.com (sign up with GitHub)

2. **Update Frontend API URLs**:
   
   Create/update `src/config.ts`:
   ```typescript
   export const API_BASE_URL = import.meta.env.PROD 
     ? 'https://kolam-backend.onrender.com'  // Your Render URL
     : 'http://localhost:5001';
   ```

3. **Build the frontend**:
   ```bash
   npm run build
   ```

4. **Deploy to Netlify**:
   
   **Option A - Drag & Drop:**
   - Go to https://app.netlify.com/drop
   - Drag the `build` folder
   
   **Option B - Git Integration:**
   - Netlify Dashboard → Add new site → Import from Git
   - Select your repository
   - Set:
     - **Build command**: `npm run build`
     - **Publish directory**: `build`
   - Click "Deploy site"

5. **Configure redirects** - Create `public/_redirects`:
   ```
   /*    /index.html   200
   ```

---

## 🚀 Option 2: Vercel (Frontend) + PythonAnywhere (Backend)

### Backend on PythonAnywhere (Free Tier)

1. **Create account**: https://www.pythonanywhere.com

2. **Set up web app**:
   - Dashboard → Web → Add new web app
   - Select Flask, Python 3.10

3. **Upload code**:
   - Use Files tab or Git clone
   - Upload the `backend` folder and all dependencies

4. **Configure WSGI** (`/var/www/yourusername_pythonanywhere_com_wsgi.py`):
   ```python
   import sys
   import os
   
   # Add your project directory to the sys.path
   project_home = '/home/yourusername/Kolam-APP'
   if project_home not in sys.path:
       sys.path.insert(0, project_home)
   
   # Add backend and other required paths
   backend_path = os.path.join(project_home, 'backend')
   aipan_path = os.path.join(project_home, 'Aipan-Kolam')
   sys.path.insert(0, backend_path)
   sys.path.insert(0, aipan_path)
   
   from backend.app import app as application
   ```

5. **Install dependencies** in Bash console:
   ```bash
   pip3 install --user Flask Flask-CORS matplotlib numpy Pillow requests python-dotenv opencv-python-headless
   ```

6. **Note your URL**: `https://yourusername.pythonanywhere.com`

### Frontend on Vercel (Free Tier)

1. **Create account**: https://vercel.com

2. **Deploy**:
   - Import your Git repository
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `build`

3. **Add environment variable**:
   - `VITE_API_URL` = `https://yourusername.pythonanywhere.com`

---

## 🚀 Option 3: GitHub Pages (Frontend Only - Static)

Best for demos where backend features aren't critical.

1. **Install gh-pages**:
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update `package.json`**:
   ```json
   {
     "homepage": "https://yourusername.github.io/Kolam-APP",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Update `vite.config.ts`**:
   ```typescript
   export default defineConfig({
     base: '/Kolam-APP/',  // Add this line
     // ... rest of config
   });
   ```

4. **Deploy**:
   ```bash
   npm run deploy
   ```

---

## 🚀 Option 4: Railway (Full Stack - Easiest)

Railway offers $5 free credits monthly - enough for small projects.

1. **Create account**: https://railway.app

2. **Create new project** → Deploy from GitHub repo

3. **Add services**:
   - **Backend Service**:
     - Start Command: `cd backend && python app.py`
     - Add Python buildpack
   
   - **Frontend Service** (or use Netlify):
     - Start Command: `npm run build && npx serve -s build -l $PORT`

4. **Set environment variables** in Railway dashboard

---

## 🚀 Option 5: Cloudflare Pages + Workers

### Frontend on Cloudflare Pages (Free)

1. **Create account**: https://pages.cloudflare.com

2. **Connect repository**:
   - Build command: `npm run build`
   - Build output: `build`

3. **Deploy** - Cloudflare handles the rest!

### Backend on Cloudflare Workers (Limited Free Tier)

For simple API endpoints, you can convert Flask routes to Workers.

---

## 📝 Configuration Files to Create

### 1. Create `backend-requirements.txt` (in project root)

```txt
Flask==3.0.0
Flask-CORS==4.0.0
matplotlib==3.8.2
numpy==1.26.2
Werkzeug==3.0.1
opencv-python-headless==4.9.0.80
Pillow>=10.0.0
requests>=2.31.0
python-dotenv>=1.0.0
gunicorn==21.2.0
```

> **Note**: Use `opencv-python-headless` instead of `opencv-python` for server deployment (no GUI required).
> **Note**: Use `tensorflow-cpu` instead of `tensorflow` to reduce memory usage on free tiers.

### 2. Create `Procfile` (for Heroku-style platforms)

```
web: gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT
```

### 3. Create `runtime.txt`

```
python-3.11.0
```

### 4. Create `netlify.toml` (for Netlify)

```toml
[build]
  command = "npm run build"
  publish = "build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 5. Create `vercel.json` (for Vercel frontend)

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 🔧 Update Frontend to Use Dynamic API URL

Create/update `src/config.ts`:

```typescript
// Determine the API base URL based on environment
const getApiBaseUrl = (): string => {
  // Check for environment variable first
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Production deployment
  if (import.meta.env.PROD) {
    // Replace with your actual deployed backend URL
    return 'https://your-kolam-backend.onrender.com';
  }
  
  // Local development
  return 'http://localhost:5001';
};

export const API_BASE_URL = getApiBaseUrl();

// API endpoints
export const API_ENDPOINTS = {
  // Aipan Generator
  AIPAN_GENERATE: `${API_BASE_URL}/generate`,
  AIPAN_STREAM: `${API_BASE_URL}/generate-stream`,
  AIPAN_PRESETS: `${API_BASE_URL}/presets`,
  
  // Hridaya Kolam
  HRIDAYA_GENERATE: `${API_BASE_URL}/hridaya/generate_kolam`,
  
  // Chowkpurana
  CHOWKPURANA_STREAM: `${API_BASE_URL}/chowkpurana/generate_stream`,
  CHOWKPURANA_PRESETS: `${API_BASE_URL}/chowkpurana/presets`,
  
  // Kolam Trace
  TRACE_PROCESS: `${API_BASE_URL}/trace/process`,
  
  // Alpona
  ALPONA_GENERATE: `${API_BASE_URL}/api/alpona/generate`,
  ALPONA_PATTERNS: `${API_BASE_URL}/api/alpona/patterns`,
  
  // Aripan-Gen
  ARIPAN_FRAME: `${API_BASE_URL}/api/aripan/generate_frame`,
  ARIPAN_PRESETS: `${API_BASE_URL}/api/aripan/presets`,
  
  // Jothi Kolam
  JOTHI_GENERATE: `${API_BASE_URL}/jothi/api/generate`,
  JOTHI_STYLES: `${API_BASE_URL}/jothi/api/styles`,
  
  // Chatbot
  CHATBOT_PREDICT: `${API_BASE_URL}/api/chatbot/predict`,
  CHATBOT_CHAT: `${API_BASE_URL}/api/chatbot/chat`,
  
  // Scan & Infer
  SCAN_PREDICT: `${API_BASE_URL}/api/predict`,
  SCAN_COMBINED: `${API_BASE_URL}/api/combined`,
  SCAN_CHECK_KOLAM: `${API_BASE_URL}/api/check-kolam`,
};
```

---

## 🌐 Environment Variables

Create `.env.production` for frontend:

```env
VITE_API_URL=https://your-backend-url.onrender.com
```

For backend (set in deployment platform):

```env
PORT=5001
GEMINI_API_KEY=your_key_here
MISTRAL_API_KEY=your_key_here
```

---

## ⚡ Quick Deploy Commands

### Deploy Frontend to Netlify (CLI)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=build
```

### Deploy Frontend to Vercel (CLI)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

---

## 🔍 Comparison of Free Hosting Options

| Platform | Frontend | Backend | Free Tier Limits | Best For |
|----------|----------|---------|------------------|----------|
| **Netlify** | ✅ Excellent | ❌ | 100GB bandwidth/mo | Frontend only |
| **Vercel** | ✅ Excellent | ⚠️ Serverless | 100GB bandwidth/mo | Full stack (serverless) |
| **Render** | ✅ Good | ✅ Good | 750 hours/mo, sleeps after 15min | Backend API |
| **Railway** | ✅ Good | ✅ Good | $5 credits/mo | Full stack |
| **PythonAnywhere** | ❌ | ✅ Good | 1 web app, limited CPU | Python backend |
| **Cloudflare Pages** | ✅ Excellent | ⚠️ Workers | Unlimited | Static frontend |
| **GitHub Pages** | ✅ Good | ❌ | 1GB storage | Static sites |

---

## 🛑 Important Notes

1. **Free tier limitations**:
   - Render free tier: Services sleep after 15 minutes of inactivity (cold start ~30 seconds)
   - PythonAnywhere free tier: Limited to specific domains, no custom domain
   - Railway: $5/month credits may run out with heavy usage

2. **TensorFlow considerations**:
   - The ML models require significant memory
   - Use `tensorflow-cpu` to reduce memory usage
   - Consider removing TensorFlow features for lighter deployment

3. **Supabase (Database)**:
   - If you're using Supabase for user data, it has a generous free tier
   - 500MB database, 1GB file storage, 2GB bandwidth

4. **CORS Configuration**:
   - Update `backend/app.py` to allow your deployed frontend domain:
   ```python
   CORS(app, origins=['https://your-frontend.netlify.app', 'http://localhost:3000'])
   ```

---

## 📞 Need Help?

- **Netlify Docs**: https://docs.netlify.com
- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app

---

## 🎉 Recommended Setup (Completely Free)

1. **Frontend**: Netlify or Cloudflare Pages (best performance, truly free)
2. **Backend**: Render (free tier, easy Python deployment)
3. **Database**: Supabase (if needed, generous free tier)

This combination gives you:
- ✅ Zero cost
- ✅ Automatic deployments from Git
- ✅ SSL certificates
- ✅ CDN for frontend
- ✅ Easy environment variable management

# Quick Start Guide

## 🚀 Start the Application in 3 Steps

### Step 1: Install Dependencies (First Time Only)

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd Aipan-Kolam
pip install -r requirements.txt

# Install Aripan-Gen dependencies
cd ../backend/aripan_gen
pip install -r requirements.txt
cd ../..
```

### Step 2: Start the Servers

**Option A - Easy Way (Windows):**
```bash
# Double-click this file or run:
start-all.bat
```

**Option B - Manual Start:**

Terminal 1 (Backend):
```bash
cd backend
python app.py
```

Terminal 2 (Frontend):
```bash
npx serve -s build -l 3000
```

### Step 3: Access the Application

1. Open your browser to: **http://localhost:3000**
2. Click on **"Generators"** in the navigation bar
3. Select **"Aripan Kolam (Generator 3)"**
4. Enjoy the animated kolam generator!

---

## 🎯 Available Generators

1. **Aipan Kolam** - Traditional Uttarakhand art
2. **Hridaya Kolam** - Heart-based patterns
3. **Chowkpurana Kolam** - Grid-based rangoli
4. **Alpona** - Bengali folk art
5. **Aripan Kolam (Generator 3)** - 🆕 Bihar/Mithila animated kolam
6. **Sikku-Kolam** - Continuous line patterns
7. **Mandala Art** - Circular mandalas
8. **Kolam Trace** - Image-to-kolam conversion

---

## 🔍 Troubleshooting

### Backend won't start?
- Make sure Python 3.8+ is installed
- Install dependencies: `pip install -r Aipan-Kolam/requirements.txt`
- Check if port 5001 is available

### Frontend won't start?
- Make sure Node.js is installed
- Run `npm install` first
- Check if port 3000 is available

### Generator 3 not loading?
- Ensure backend is running on http://localhost:5001
- Check browser console for errors
- Verify files exist in `public/aripan-gen/`

### API not responding?
- Verify backend is running: http://localhost:5001/api/aripan/health
- Should return: `{"status": "healthy", "generator": "Aripan-Gen Kolam Animator"}`

---

## 📞 Need Help?

Check these files for detailed information:
- `README.md` - Complete project documentation
- `INTEGRATION_SUMMARY.md` - What was integrated and how
- `backend/README.md` - Backend API documentation

---

## ✨ Enjoy Creating Beautiful Kolam Art! ✨

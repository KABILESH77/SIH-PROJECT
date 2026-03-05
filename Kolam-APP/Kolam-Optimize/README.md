# KolamPerfect AI

An AI-powered web application that transforms rough hand-drawn Kolam sketches into mathematically perfect, symmetrical designs with intelligent geometric analysis and precision reconstruction capabilities.

## 🎨 What is a Kolam?

Kolam is a traditional South Indian art form consisting of geometric patterns drawn on the ground using rice flour. These intricate designs are known for their mathematical precision, symmetry, and continuous loops.

## ✨ Features

### 🖼️ AI-Powered Image Refinement
- Upload rough hand-drawn Kolam sketches
- AI automatically corrects curves, straightens lines, and enforces symmetry
- Preserves original pattern topology while creating vector-quality output
- Produces crisp black-and-white designs ready for print

### 🔢 Mathematical Reconstruction Engine
- **Intelligent Geometric Analysis**: AI automatically detects and classifies kolam parameters
- **9 Kolam Types Supported**: Aipan, Hridaya, Jothi, Aripan, Chowkpurana, Muggu, Sikku, Mandala, Alpona
- **Comprehensive Parameter Detection**:
  - Structure & Symmetry (radial, bilateral, rotational)
  - Dot grid details (count, type, arrangement)
  - Petal & layer counts
  - Line behavior (style, smoothness, closure)
  - Decorative elements (symbols, borders)
- **3-Phase Intelligent Reconstruction**:
  1. **Phase 1 - Analysis**: Extract geometric parameters from refined image
  2. **Phase 2 - Merge**: Combine detected parameters with user constraints
  3. **Phase 3 - Generate**: Create mathematically perfect new kolam
- **Precision Constraint Application**: Apply mathematical rules while preserving topology
- **User Override**: User inputs take priority over detected values

### 🎯 Product Mockup Visualization
View your refined Kolam design on various products:
- **Apparel** (T-shirts, clothing)
- **Mobile Cases**
- **Coffee Mugs**
- **Saree Borders**
- **Floor Tiles**
- **Stickers/Magnets**

### 🎨 Customization Options
- **Surface Colors**: White, cream, black, navy, red
- **Interactive Positioning**: Drag to reposition design on products
- **Zoom Controls**: Scale design up/down
- **Rotation**: Rotate design in 15° increments
- **Reset**: Quick reset to default positioning

### 💾 Export & Download
- Download refined Kolam designs as high-quality PNG images
- Share product mockups
- Print-ready output

### 📜 History & Database Storage (Optional)
- **Supabase Integration**: Store all generated kolams in the cloud
- **History Sidebar**: View all previously generated kolams
- **Quick Access**: Click any history item to reload it
- **Metadata Tracking**: Saves kolam type, field values, AI engine used, timestamps
- **Delete Feature**: Remove unwanted entries from history
- **Automatic Saving**: Generated kolams are automatically saved when Supabase is configured

## 🏗️ Architecture

### Tech Stack

**Frontend**:
- **Framework**: React 19.2.1 with TypeScript
- **Build Tool**: Vite 6.2.0
- **Styling**: Tailwind CSS (CDN)
- **Icons**: Lucide React
- **Database**: Supabase (optional, for history storage)

**Backend Options** (Hybrid Architecture):
1. **Google Gemini AI** (Cloud-based)
   - Model: Gemini 2.5 Flash Image & 2.0 Flash Exp
   - Creative, AI-powered analysis and generation
   - Requires API key

2. **Mistral AI** (Cloud-based, Optional)
   - Model: Pixtral 12B (Vision model)
   - Specialized for kolam pattern detection
   - Fast field schema generation
   - Requires API key
   - **Used for detecting kolam type and determining input fields**

3. **Python Backend** (Local, Optional)
   - Flask 3.0.0 REST API
   - OpenCV 4.8.1 for computer vision
   - NumPy, SciPy, Shapely for geometric processing
   - Fast, algorithmic analysis and generation
   - No API key required

### AI Processing Flow

```
┌─────────────────────────────────────────┐
│         User Uploads Kolam Image        │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   Step 1: Image Refinement              │
│   (Gemini 2.5 Flash Image)              │
│   - Clean lines, enforce symmetry       │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   Step 2: Pattern Detection             │
│   (Mistral Pixtral 12B OR Gemini 2.0)  │
│   - Detect kolam type                   │
│   - Generate field schema               │
│   - Return input requirements           │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   Step 3: Dynamic UI Display            │
│   - Show type-specific fields           │
│   - User customizes parameters          │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│   Step 4: Final Generation              │
│   (Gemini AI OR Python Backend)         │
│   - Apply user parameters               │
│   - Generate perfect kolam              │
└─────────────────────────────────────────┘
```

### Dual Processing Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (React + Vite)         │
│   - Upload & Refine with Gemini AI     │
│   - Display & Product Mockups           │
│   - Backend Selection Toggle            │
└─────────────┬───────────────────────────┘
              │
              ├─────────────────────────────┐
              │                             │
    ┌─────────▼──────────┐      ┌──────────▼─────────┐
    │  Gemini AI API     │      │  Python Backend    │
    │  (Cloud)           │      │  (Local Flask)     │
    ├────────────────────┤      ├────────────────────┤
    │ • Image refinement │      │ • Geometric analysis│
    │ • AI analysis      │      │ • Pattern generation│
    │ • Creative recon   │      │ • Fast processing  │
    └────────────────────┘      └────────────────────┘
```

**Users can switch between**:
- **🤖 Gemini AI**: Creative, cloud-based, requires API key
- **🐍 Python**: Fast, algorithmic, local, no API key needed

### Project Structure
```
Kolam-Optimize/
├── components/
│   ├── Header.tsx              # App header with branding
│   ├── UploadZone.tsx          # Drag-and-drop image upload
│   ├── AnalysisDisplay.tsx     # AI-detected parameter visualization
│   ├── DynamicFieldsPanel.tsx  # Dynamic input fields based on kolam type
│   ├── HistorySidebar.tsx      # History sidebar for saved kolams
│   └── ProductPreview.tsx      # Product mockup visualizer
├── services/
│   ├── geminiService.ts        # Google Gemini AI integration
│   ├── mistralService.ts       # Mistral AI integration for pattern detection
│   ├── pythonService.ts        # Python backend API client
│   └── supabaseService.ts      # Supabase database operations
├── lib/
│   └── supabase.ts             # Supabase client configuration
├── backend/                    # Python backend (optional)
│   ├── app.py                  # Flask API server
│   ├── kolam_analyzer.py       # Computer vision analysis
│   ├── kolam_generator.py      # Algorithmic pattern generation
│   ├── requirements.txt        # Python dependencies
│   └── README.md               # Backend setup guide
├── App.tsx                     # Main application component
├── index.tsx                   # React entry point
├── types.ts                    # TypeScript type definitions
├── index.html                  # HTML template
├── vite.config.ts              # Vite configuration
├── SUPABASE_SETUP.md           # Supabase database setup guide
└── .env.example                # Environment variable template
```

## 🚀 How It Works

### 1. **Image Upload**
- User uploads a hand-drawn Kolam sketch (JPG, PNG, WEBP)
- Supports drag-and-drop or click-to-browse
- File validation (max 10MB, image types only)
- Converts to base64 for API transmission

### 2. **AI Processing - Initial Refinement** (`geminiService.ts`)
The application uses **Google Gemini 2.5 Flash Image** model with a specialized prompt:

```typescript
model: 'gemini-2.5-flash-image'
temperature: 0.2  // Low temperature for precision
```

**AI Instructions**:
- **Fidelity**: Preserve exact topology, don't invent new patterns
- **Geometry Repair**: Convert wobbles to smooth Bézier curves, close gaps, sharpen corners
- **Symmetry Enforcement**: Detect and enforce radial/reflectional symmetry
- **Visual Style**: High-contrast black lines on pure white background

The AI acts as a "precision vector art engine" that:
1. Traces the exact topology of the input
2. Repairs geometric imperfections
3. Enforces symmetry across detected axes
4. Outputs print-ready technical drawings

### 3. **Mathematical Reconstruction** (Optional)
After initial refinement, users can apply precise mathematical constraints with intelligent analysis:

**Phase 1 - Automatic Analysis**:
```typescript
model: 'gemini-2.0-flash-exp'
temperature: 0.1
responseMimeType: "application/json"
```

The AI analyzes the refined kolam and extracts:
- **Kolam Type Classification**: Identifies one of 9 traditional styles (Aipan, Hridaya, Jothi, etc.)
- **Structure & Symmetry**: Detects radial axes, bilateral symmetry, rotational degrees
- **Dot Grid**: Counts total dots, identifies grid type (square/triangular/hexagonal/circular/fibonacci)
- **Geometric Elements**: Counts petals, layers, measures smoothness
- **Line Behavior**: Classifies style (straight/bezier/interlaced/looped/maurer/rose/epicycloid)
- **Decorative Features**: Detects central symbols, borders, closures

Returns structured JSON with all detected parameters.

**Phase 2 - Intelligent Merge**:
- Combines user-provided constraints with AI-detected parameters
- User inputs take PRIORITY (override detected values)
- Preserves unspecified parameters from detection
- Maintains topology and traditional aesthetics

**Phase 3 - Precision Generation**:
```typescript
model: 'gemini-2.5-flash-image'
temperature: 0.05  // Ultra-low for maximum precision
```

Generates new kolam by:
1. Creating exact dot grid based on merged parameters
2. Redrawing curves with detected line style
3. Applying specified symmetry transformations
4. Integrating exact petal/loop count
5. Maintaining original design spirit and topology
6. Enforcing mathematical perfection

### 4. **Result Display**
- Original sketch shown on the left
- Refined result displayed on the right
- Automatic smooth scroll to results
- Download button for refined image
- **AI Analysis Panel**: Shows detected kolam type and all geometric parameters
- Mathematical constraint panel appears below

### 5. **Product Mockups** (`ProductPreview.tsx`)
- **Blend Modes**: Uses CSS `mix-blend-mode: multiply` for light surfaces, inverted with `screen` blend for dark surfaces
- **Transform State**: Maintains position (x, y) and scale values
- **Touch/Mouse Support**: Unified event handling for drag interactions
- **Responsive Design**: Adapts to mobile and desktop viewports

### 6. **State Management** (`App.tsx`)
Uses React hooks for state:
```typescript
AppStatus {
  IDLE           // Ready for upload
  PROCESSING     // AI is refining image
  ANALYZING      // Phase 1: Extracting geometric parameters
  RECONSTRUCTING // Phase 2 & 3: Merging & generating
  COMPLETED      // Result ready
  ERROR          // Processing failed
}

KolamAnalysisResult {
  kolamType      // Classified kolam type (9 options)
  detectedInputs // All extracted geometric parameters
}

MathematicalConstraints {
  dotCount       // Total dots in grid
  gridSize       // Grid arrangement (e.g., "5x5")
  symmetryType   // Type of symmetry to apply
  petalCount     // Number of loops/petals
}
```

## 🛠️ Installation & Setup

### Prerequisites

**Frontend**:
- Node.js v20.19.0 or higher (v20.11.0+ works but may show warnings)
- npm 10.x

**Python Backend** (Optional):
- Python 3.8+
- pip package manager

### Frontend Installation

1. **Clone the repository**
```bash
git clone https://github.com/nareshlab/Kolam-Optimize.git
cd Kolam-Optimize
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the project root:
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
# Required: Gemini AI for image refinement and generation
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here

# Optional: Mistral AI for pattern detection (recommended)
VITE_MISTRAL_API_KEY=your_actual_mistral_api_key_here

# Optional: Supabase for history storage
VITE_SUPABASE_URL=your_supabase_project_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Optional: Python backend URL
VITE_PYTHON_API_URL=http://localhost:5000
```

**Get your API keys:**
- Gemini: https://aistudio.google.com/app/apikey
- Mistral: https://console.mistral.ai/
- Supabase: https://supabase.com/dashboard (see SUPABASE_SETUP.md)

**Note:** If Mistral API key is not provided, the system will automatically fall back to Gemini AI for pattern detection.

4. **Start development server**
```bash
npm run dev
```

The app will be available at `http://localhost:3001/`

### Mistral AI Integration (Recommended for Pattern Detection)

**Why use Mistral AI?**
- ⚡ Faster kolam pattern detection
- 🎯 Specialized vision model (Pixtral 12B)
- 🔍 More accurate field schema generation
- 💰 Cost-effective for detection tasks

**How it works:**
1. Upload kolam image
2. Gemini refines the image
3. **Mistral detects pattern type** (Sikku, Mandala, Muggu, etc.)
4. System displays type-specific input fields
5. User customizes parameters
6. Gemini/Python generates final kolam

If `VITE_MISTRAL_API_KEY` is not set, the system automatically uses Gemini for all steps.

### Python Backend Installation (Optional)

The Python backend provides fast, algorithmic kolam processing without requiring an AI API key.

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Create virtual environment**

**Windows:**
```powershell
python -m venv venv
.\venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

3. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

4. **Start Flask server**
```bash
python app.py
```

The Python backend will run at `http://localhost:5000`

5. **Verify backend is running**

The frontend will automatically detect the Python backend. You'll see a toggle in the UI to switch between:
- **🐍 Python (Fast, Algorithmic, Local)** - No API key required
- **🤖 Gemini AI (Creative, Cloud-based)** - Requires API key

For detailed Python backend documentation, see [`backend/README.md`](backend/README.md).

### Supabase History Setup (Optional)

To enable the history feature that stores all generated kolams:

1. **Create a Supabase account** at https://supabase.com/dashboard

2. **Follow the detailed setup guide** in [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md)

The setup guide includes:
- Creating the database schema (kolam_history table)
- Setting up storage bucket for images
- Configuring Row Level Security policies
- Environment variable configuration
- Testing and verification steps

3. **Quick setup summary:**
```sql
-- Run this SQL in your Supabase project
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
```

4. **Add credentials to `.env`:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Features enabled with Supabase:**
- 📜 History sidebar showing all generated kolams
- 🔍 Click any history item to reload it
- 🗑️ Delete unwanted entries
- 💾 Automatic saving after generation
- ☁️ Cloud storage for images

### Python Backend API Endpoints

**Health Check:**
```
GET /health
```

**Analyze Kolam:**
```
POST /api/analyze
Body: { "image": "data:image/png;base64,..." }
```

**Generate Kolam:**
```
POST /api/generate
Body: { 
  "constraints": {...}, 
  "kolamType": "Sikku", 
  "detectedParams": {...} 
}
```

**Intelligent Reconstruction:**
```
POST /api/reconstruct
Body: { 
  "image": "data:image/png;base64,...", 
  "constraints": {...} 
}
```

### Build for Production
```bash
npm run build
npm run preview
```

## 🔑 API Configuration

The application uses Google Gemini AI API. The API key is currently hardcoded in `services/geminiService.ts`:

```typescript
const ai = new GoogleGenAI({ 
  apiKey: 'AIzaSyDBahkO51U0W2Km7sgJPwmY0t_1S4yR8V0' 
});
```

**For production**: Move this to an `.env` file:
```env
VITE_GEMINI_API_KEY=your_api_key_here
```

Then update `geminiService.ts`:
```typescript
const ai = new GoogleGenAI({ 
  apiKey: import.meta.env.VITE_GEMINI_API_KEY 
});
```

## 🎯 Use Cases

1. **Artists & Designers**: Quickly digitize hand-drawn Kolam patterns with mathematical precision
2. **Print Shops**: Generate print-ready artwork from customer sketches with exact specifications
3. **Product Designers**: Visualize traditional patterns on modern products with custom constraints
4. **Cultural Preservation**: Document and digitize traditional Kolam designs with mathematical accuracy
5. **Educational**: Teach geometry, symmetry, and mathematical patterns through interactive art
6. **Textile Industry**: Create precise patterns for sarees, fabrics with specific grid requirements
7. **Architecture**: Generate tile patterns with exact symmetry and dot arrangements

## 🔬 Technical Details

### Image Processing Pipeline

**Stage 1: Initial Refinement**
1. **Input**: User uploads image → converted to base64
2. **Transmission**: Base64 sent to Gemini API with refinement prompt
3. **AI Processing**: 
   - Topology detection
   - Curve smoothing
   - Symmetry enforcement
   - High-contrast rendering
4. **Output**: Returns base64 PNG image
5. **Display**: Converted to data URL for browser rendering

**Stage 2: Intelligent Mathematical Reconstruction (Optional)**

**Phase 1 - Geometric Analysis**:
1. **Input**: Refined image
2. **AI Model**: Gemini 2.0 Flash Exp (JSON output mode)
3. **Analysis**:
   - Classify kolam type (9 traditional styles)
   - Extract symmetry parameters
   - Count and classify dot grid
   - Detect petals, layers, line styles
   - Identify decorative elements
4. **Output**: Structured JSON with all geometric parameters
5. **Display**: Visual analysis panel with detected values

**Phase 2 - Parameter Merging**:
1. **Inputs**: User constraints + AI-detected parameters
2. **Logic**:
   - User inputs override detected values
   - Unspecified aspects use detected defaults
   - Validate parameter compatibility
3. **Preparation**: Build comprehensive reconstruction prompt

**Phase 3 - Precision Generation**:
1. **Input**: Original image + merged parameters
2. **AI Model**: Gemini 2.5 Flash Image (ultra-low temp 0.05)
3. **Reconstruction**:
   - Generate exact dot grid per specifications
   - Redraw curves using detected line style
   - Apply symmetry transformations
   - Integrate exact petal count
   - Preserve topology and aesthetics
   - Enforce mathematical precision
4. **Output**: New mathematically-perfect Kolam PNG
5. **Validation**: Verify all constraints satisfied

### Reconstruction Algorithm

The KolamPerfect AI Reconstruction Engine follows this 3-phase workflow:

```
Input: Refined Kolam + User Constraints

PHASE 1: GEOMETRIC ANALYSIS
├─ Kolam Type Classification
│  ├─ Identify style (Aipan/Hridaya/Jothi/etc.)
│  └─ Detect cultural origin
├─ Symmetry Detection
│  ├─ Count radial symmetry axes
│  ├─ Detect bilateral/mirror symmetry
│  └─ Measure rotational degrees
├─ Dot Grid Analysis
│  ├─ Count total dots
│  ├─ Classify grid type
│  └─ Determine arrangement (rows × cols)
├─ Geometric Elements
│  ├─ Count petals/loops
│  ├─ Measure layers
│  └─ Detect scallop edges
├─ Line Behavior Analysis
│  ├─ Classify line style
│  ├─ Measure smoothness (0-100)
│  └─ Detect closure type
└─ Decorative Element Detection
   ├─ Identify central symbols
   └─ Detect borders (outer/zigzag)

PHASE 2: INTELLIGENT MERGE
├─ Priority Rules
│  ├─ User inputs OVERRIDE detected values
│  └─ Detected values fill unspecified parameters
├─ Parameter Validation
│  ├─ Check constraint compatibility
│  └─ Ensure mathematical feasibility
└─ Prompt Construction
   └─ Build comprehensive generation instruction

PHASE 3: PRECISION GENERATION
├─ Grid Generation
│  ├─ Calculate exact dot positions
│  ├─ Apply user-specified count
│  └─ Use detected grid type
├─ Curve Reconstruction
│  ├─ Use detected line style
│  ├─ Apply smoothness level
│  └─ Ensure gapless connections
├─ Symmetry Application
│  ├─ Apply user-specified symmetry
│  ├─ Use detected rotational degrees
│  └─ Enforce mathematical precision
├─ Petal Integration
│  ├─ Generate exact petal count
│  ├─ Distribute evenly
│  └─ Maintain continuous flow
└─ Quality Assurance
   ├─ Verify all constraints met
   └─ Preserve original topology

Output: Mathematically Perfect Kolam PNG
```

### Performance Optimizations
- **Lazy Loading**: Images load on-demand
- **Auto-scroll**: Smooth scroll to results when ready
- **Debounced Transforms**: Efficient drag/zoom updates
- **CSS Transitions**: Hardware-accelerated animations

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive (iOS Safari, Chrome Mobile)
- Touch and mouse event support

## 📦 Dependencies

### Frontend Production
- `react` & `react-dom`: ^19.2.1
- `lucide-react`: ^0.556.0 (Icons)
- `@google/genai`: ^1.31.0 (AI SDK)

### Frontend Development
- `typescript`: ~5.8.2
- `vite`: ^6.2.0
- `@vitejs/plugin-react`: ^5.0.0
- `@types/node`: ^22.14.0

### Python Backend (Optional)
- `Flask`: 3.0.0 (REST API server)
- `flask-cors`: 5.0.0 (CORS support)
- `opencv-python`: 4.8.1.78 (Computer vision)
- `numpy`: 1.26.2 (Numerical computing)
- `scipy`: 1.11.4 (Scientific computing)
- `scikit-image`: 0.22.0 (Image processing)
- `Pillow`: 10.1.0 (Image handling)
- `Shapely`: 2.0.2 (Geometric operations)
- `matplotlib`: 3.8.2 (Visualization)

## 🐛 Troubleshooting

### Frontend Issues

**Port Already in Use**
If port 3000 is occupied, Vite automatically tries 3001, 3002, etc.

**Image Not Generating**
- Check internet connection
- Verify Gemini API key is valid
- Ensure image is under 10MB
- Try a clearer/simpler sketch

**Reconstruction Not Working**
- Ensure dot count matches grid dimensions (e.g., 5x5 = 25 dots)
- Try simpler grid sizes first (3x3, 5x5)
- Verify petal count is reasonable for grid size
- Check that initial refinement completed successfully

**Constraints Not Applied Correctly**
- Use standard grid formats (NxN) for best results
- Start with common symmetry types (radial, mirror)
- Ensure petal count is divisible by symmetry fold (e.g., 8 petals for fourfold)
- Lower petal counts (4-12) work better than very high numbers

**Blank Screen**
- Clear browser cache
- Check browser console for errors
- Verify all dependencies are installed: `npm install`

### Python Backend Issues

**Backend Not Detected**
- Ensure Flask server is running: `python app.py`
- Check backend is on port 5000: `curl http://localhost:5000/health`
- Verify `VITE_PYTHON_API_URL` in `.env` is correct
- Check for CORS errors in browser console

**Module Not Found Errors**
- Activate virtual environment
- Install dependencies: `pip install -r requirements.txt`
- Verify Python version: `python --version` (should be 3.8+)

**Port 5000 Already in Use**
- Change port in `backend/app.py`: `app.run(port=5001)`
- Update `.env`: `VITE_PYTHON_API_URL=http://localhost:5001`

**Analysis/Generation Fails**
- Check image format is valid (PNG, JPG, WEBP)
- Ensure image is not corrupted
- Check Flask logs for error details
- Try simpler constraints first

## 🔄 Backend Selection Guide

### When to Use Python Backend:
- ✅ Fast, local processing needed
- ✅ No internet connection available
- ✅ Don't want to use AI API credits
- ✅ Need algorithmic precision
- ✅ Working with traditional kolam patterns

### When to Use Gemini AI:
- ✅ Want creative, AI-generated variations
- ✅ Processing complex, unusual patterns
- ✅ Need intelligent interpretation
- ✅ Don't want to set up Python backend
- ✅ Prefer cloud-based processing

### Performance Comparison:
| Feature | Python Backend | Gemini AI |
|---------|---------------|-----------|
| Speed | ~200-800ms | ~2-5 seconds |
| Cost | Free (local) | API credits |
| Creativity | Algorithmic | AI-powered |
| Setup | Moderate | Easy |
| Internet | Not required | Required |

## 📝 License

This project is open-source. Please check the repository for license details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📧 Contact

Repository: [nareshlab/Kolam-Optimize](https://github.com/nareshlab/Kolam-Optimize)

---

**Built with ❤️ for preserving and modernizing traditional Indian art forms**

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

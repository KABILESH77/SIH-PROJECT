# Kolam-APP

Field Study - https://drive.google.com/drive/folders/1OI9PNmB2shJHlK0Mj3XxTQfHSE1OaXl5?usp=drive_link 

A comprehensive web application for generating and exploring various types of traditional Indian Kolam art patterns, including Aipan, Hridaya, Chowkpurana, Alpona, Aripan-Gen, and Sikku-Kolam generators.

## Features

### Multiple Kolam Generators
1. **Aipan Kolam Generator** - Traditional Uttarakhand art patterns
2. **Hridaya Kolam Generator** - Heart-based mathematical patterns
3. **Chowkpurana Kolam Generator** - Grid-based rangoli patterns
4. **Alpona Generator** - Bengali folk art patterns
5. **Aripan-Gen Kolam Animator** - Bihar/Mithila animated sacred geometry (Generator 3)
6. **Sikku-Kolam Generator** - South Indian continuous line patterns
7. **Mandala Art Generator** - Circular mandala patterns
8. **Kolam Trace** - Image-to-kolam conversion tool

### Unified Backend
All generators are served from a single unified Flask backend running on port 5001, making it easy to manage and deploy.

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8+
- npm or yarn

### Installation

1. **Install Frontend Dependencies**
```bash
npm install
```

2. **Install Backend Dependencies**
```bash
cd Aipan-Kolam
pip install -r requirements.txt
cd ../backend/aripan_gen
pip install -r requirements.txt
cd ../..
```

### Running the Application

#### Option 1: Using Batch Scripts (Windows)
```bash
# Start both frontend and backend together
start-all.bat

# Or start them separately:
start-backend.bat   # Backend on http://localhost:5001
start-frontend.bat  # Frontend on http://localhost:3000
```

#### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```

**Terminal 2 - Frontend (Production):**
```bash
npm run build
npx serve -s build -l 3000
```

**Or for Development:**
```bash
npm run dev
```

### Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5001

## Project Structure

```
Kolam-APP/
├── src/                          # React frontend source
│   ├── components/
│   │   ├── pages/               # Page components
│   │   │   ├── AipanGeneratorPage.tsx
│   │   │   ├── HridayaKolamPage.tsx
│   │   │   ├── ChowkpuranaKolamPage.tsx
│   │   │   ├── AlponaGeneratorPage.tsx
│   │   │   ├── AripanGenPage.tsx      # Generator 3
│   │   │   ├── SikkuKolamPage.tsx
│   │   │   └── ...
│   │   └── layout/              # Layout components
│   └── App.tsx                  # Main app with routing
├── public/
│   └── aripan-gen/              # Aripan-Gen static HTML files
│       ├── index.html
│       ├── kolam_animator.html
│       └── kolam_svg_animator.html
├── backend/
│   ├── aripan_gen/              # Aripan-Gen backend module
│   │   ├── kolam_animator.py
│   │   └── requirements.txt
│   └── README.md
├── Aipan-Kolam/                 # Unified backend (Flask)
│   ├── app.py                   # Main backend server
│   ├── aipan_art_generator.py
│   └── requirements.txt
├── Aripan-Gen/                  # Original Aripan-Gen repo
├── Sikku-Kolam/                 # Sikku-Kolam components
├── mandala-art/                 # Mandala generators
├── hridaya-kolam/               # Hridaya kolam backend
├── Alpona-main/                 # Alpona generator
├── build/                       # Production build output
├── start-all.bat               # Start both servers
├── start-backend.bat           # Start backend only
├── start-frontend.bat          # Start frontend only
└── README.md                   # This file
```

## API Endpoints

### Aripan-Gen Kolam Animator (Generator 3)
- `POST /api/aripan/generate_frame` - Generate animation frame
- `GET /api/aripan/presets` - Get available presets
- `GET /api/aripan/health` - Health check

### Other Generators
See [backend/README.md](backend/README.md) for complete API documentation.

## Development

### Frontend Development
```bash
npm run dev
```
The development server will start on http://localhost:5173 with hot reload.

### Building for Production
```bash
npm run build
```
Production files will be generated in the `build/` directory.

### Backend Development
The unified backend in `backend/app.py` serves all generators. To add a new generator:
1. Add the generator module to the appropriate folder
2. Import the module in `backend/app.py`
3. Add routes with appropriate prefixes (e.g., `/api/newgen/`)

## Technologies Used

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)

### Backend
- Flask
- NumPy
- Matplotlib
- PIL/Pillow
- OpenCV (for trace)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project combines multiple generators with different licenses. See individual folders for specific license information.

## Acknowledgments

- Original Figma design: https://www.figma.com/design/RKWdPLNLgdezALG94qOyoR/Kolam-AI-Website-UI-Design
- Aripan-Gen: https://github.com/MelvinFredrickJS/Aripan_Gen
- All generator creators and contributors

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

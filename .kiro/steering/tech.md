# Technology Stack & Build System

## Backend Stack
- **Framework**: FastAPI (Python 3.8+) with Uvicorn ASGI server
- **AI/ML**: Google Gemini AI API, scikit-learn, joblib for ML models
- **Database**: MongoDB (primary) with SQLite fallback, SQLAlchemy ORM
- **Authentication**: JWT tokens, Firebase Auth integration, bcrypt password hashing
- **Task Queue**: Celery with Redis backend for async processing
- **Image Processing**: OpenCV, Pillow, pytesseract for OCR functionality
- **Additional**: python-dotenv, requests, python-multipart

## Frontend Stack
- **Framework**: React 18 with Create React App
- **Styling**: Tailwind CSS with custom medical theme
- **Animations**: Framer Motion for smooth transitions
- **Icons**: Lucide React icon library
- **Utilities**: clsx, tailwind-merge for conditional styling
- **Features**: Speech recognition API, file upload handling

## Development Tools
- **Build System**: npm/yarn for frontend, pip for Python dependencies
- **CSS Processing**: PostCSS with Autoprefixer
- **Hot Reload**: React Scripts (frontend), Uvicorn reload (backend)
- **Concurrency**: concurrently for running multiple servers

## Common Commands

### Development Setup
```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies  
npm install

# Start both servers concurrently
npm run dev

# Start servers separately
npm run server    # Backend on port 8000
npm run client    # Frontend on port 3000
```

### Production Build
```bash
# Build React app
npm run build

# Start production backend
python -m uvicorn app:app --host 0.0.0.0 --port 8000

# Windows batch launcher
run_servers.bat
```

### Testing & Development
```bash
# Run React tests
npm test

# Python quick start
python start.py

# Test database connection
python test_db_debug.py
```

## Environment Configuration
- `.env` file for API keys (GEMINI_API_KEY, MONGODB_URL, etc.)
- Firebase service account configuration
- Database connection strings for MongoDB/SQLite
- CORS settings for cross-origin requests
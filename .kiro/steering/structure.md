# Project Structure & Organization

## Root Directory Layout
```
├── src/                    # React frontend source code
├── server/                 # Node.js Express server (legacy)
├── frontend/               # Static HTML/CSS/JS files
├── public/                 # React public assets
├── build/                  # React production build output
├── venv/                   # Python virtual environment
├── node_modules/           # Node.js dependencies
├── __pycache__/            # Python bytecode cache
└── .kiro/                  # Kiro IDE configuration
```

## Backend Files (Python)
- **app.py**: Main FastAPI application with all endpoints
- **flask_app.py**: Alternative Flask implementation
- **medical_agents.py**: Multi-agent medical team system
- **firebase_config.py**: Firebase authentication and messaging
- **start.py**: Quick start script for development
- **train_model.py**: ML model training utilities
- **test_*.py**: Various test files for different components

## Frontend Structure (React)
```
src/
├── components/             # Reusable React components
│   ├── ChatMessage.js      # Individual chat message
│   ├── TypingIndicator.js  # AI typing animation
│   ├── VoiceInput.js       # Speech recognition
│   ├── Login.js            # Authentication forms
│   └── [Feature]*.js       # Feature-specific components
├── hooks/                  # Custom React hooks
├── utils/                  # Utility functions (cn.js for classnames)
├── App.js                  # Main application component
├── index.js                # React entry point
└── index.css               # Global styles with Tailwind
```

## Configuration Files
- **package.json**: Node.js dependencies and scripts
- **requirements.txt**: Python dependencies
- **tailwind.config.js**: Tailwind CSS configuration with medical theme
- **postcss.config.js**: PostCSS configuration
- **.env**: Environment variables (API keys, database URLs)
- **run_servers.bat**: Windows batch file for easy startup

## Data & Models
- **model.pkl**: Trained ML model for symptom analysis
- **vectorizer.pkl**: Text vectorization model
- **tag_encoder.pkl**: Label encoding for medical categories
- **train_data_chatbot.csv**: Training dataset
- **response.json**: API response templates

## Database Schema
- **users**: User authentication and profiles
- **chat_messages**: Chat history and conversations
- **medical_cases**: Patient cases and diagnoses
- **agent_team**: Multi-agent system data
- **vaccine_appointments**: Vaccination scheduling
- **medications**: Prescription management
- **questionnaires**: Health assessment forms

## Naming Conventions
- **Python files**: snake_case (e.g., `medical_agents.py`)
- **React components**: PascalCase (e.g., `ChatMessage.js`)
- **CSS classes**: Tailwind utilities with custom medical theme
- **API endpoints**: RESTful with kebab-case paths
- **Database collections**: snake_case with descriptive names

## Development Workflow
1. Backend development in Python files (app.py, medical_agents.py)
2. Frontend development in src/ directory
3. Shared configuration in root-level config files
4. Testing with dedicated test_*.py files
5. Production builds in build/ directory
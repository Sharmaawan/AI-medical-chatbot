from flask import Flask, request, jsonify, send_from_directory, Response
from flask_cors import CORS
import os
from datetime import datetime
import json
import logging
import base64
from io import BytesIO
from PIL import Image
import pytesseract
import cv2
import numpy as np
from dotenv import load_dotenv
import requests
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import google.generativeai as genai
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
import joblib
import pandas as pd
from medical_agents import medical_team, MedicalCase, AgentType
import uuid

# Database imports
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("flask_backend_startup.log", mode='w'),
        logging.StreamHandler()
    ]
)

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///vaccine_appointments.db")
engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db_connection():
    """Get database connection"""
    return SessionLocal()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Configure OCR
try:
    pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    OCR_AVAILABLE = True
except:
    OCR_AVAILABLE = False

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Mount static files
@app.route('/static/<path:path>')
def serve_static(path):
    return send_from_directory('build', path)

@app.route('/')
def serve_frontend():
    return send_from_directory('build', 'index.html')

@app.route('/test-db')
def test_db():
    """Test database connection"""
    try:
        with get_db_connection() as conn:
            result = conn.execute(text('SELECT COUNT(*) as count FROM parents'))
            row = result.fetchone()
            return jsonify({
                'status': 'success',
                'message': 'Database connection successful',
                'parent_count': row[0]
            })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Database connection failed: {str(e)}'
        }), 500

# Database initialization
def init_db():
    """Initialize database tables"""
    with engine.connect() as conn:
        # Create tables
        conn.execute(text('''
            CREATE TABLE IF NOT EXISTS parents (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phone VARCHAR(255),
                address TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        '''))

        conn.execute(text('''
            CREATE TABLE IF NOT EXISTS children (
                id VARCHAR(255) PRIMARY KEY,
                parent_id VARCHAR(255),
                name VARCHAR(255) NOT NULL,
                date_of_birth DATE NOT NULL,
                gender VARCHAR(50),
                medical_history TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (parent_id) REFERENCES parents(id)
            )
        '''))

        conn.execute(text('''
            CREATE TABLE IF NOT EXISTS appointments (
                id VARCHAR(255) PRIMARY KEY,
                child_id VARCHAR(255),
                vaccine_type VARCHAR(255) NOT NULL,
                appointment_date DATETIME NOT NULL,
                status VARCHAR(50) DEFAULT 'scheduled',
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (child_id) REFERENCES children(id)
            )
        '''))

        conn.commit()

# Initialize database on startup
try:
    init_db()
    logging.info("Database initialized successfully")
except Exception as e:
    logging.error(f"Failed to initialize database: {str(e)}")
    print(f"Database initialization error: {str(e)}")

# Load ML model
model = None
def load_ml_model():
    global model
    if os.path.exists("model.pkl"):
        try:
            model = joblib.load("model.pkl")
            logging.info("Loaded existing ML model")
        except:
            model = None

load_ml_model()

# API Routes

@app.route('/chat', methods=['POST'])
def chat():
    """Chat endpoint with medical analysis"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        user_id = data.get('user_id', 'default')

        # Process message and return response
        response = process_chat_message(message, user_id)
        return jsonify({
            'response': response,
            'disclaimer': 'This is AI-generated advice. Consult a healthcare professional.',
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'response': f'Error: {str(e)}',
            'disclaimer': 'This is AI-generated advice. Consult a healthcare professional.',
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/analyze_prescription', methods=['POST'])
def analyze_prescription():
    """Analyze prescription image"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if not file:
            return jsonify({'error': 'Empty file'}), 400

        # Process image
        image_data = file.read()
        nparr = np.frombuffer(image_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if not OCR_AVAILABLE:
            return jsonify({'error': 'OCR not available'}), 501

        # OCR processing
        text = pytesseract.image_to_string(img)

        # Analyze text
        analysis = analyze_prescription_text(text)

        return jsonify({
            'extracted_text': text,
            'detected_medicines': analysis['medicines'],
            'probable_conditions': analysis['conditions'],
            'suggested_specialists': analysis['specialists'],
            'disclaimer': 'This is for informational purposes only.'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/parents', methods=['POST'])
def create_parent():
    """Create a new parent"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        required_fields = ['name', 'email']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        parent_id = str(uuid.uuid4())

        with get_db_connection() as conn:
            conn.execute(text('''
                INSERT INTO parents (id, name, email, phone, address)
                VALUES (:id, :name, :email, :phone, :address)
            '''), {
                'id': parent_id,
                'name': data['name'],
                'email': data['email'],
                'phone': data.get('phone'),
                'address': data.get('address')
            })
            conn.commit()

        logging.info(f"Created parent: {parent_id}")
        return jsonify({
            'id': parent_id,
            'name': data['name'],
            'email': data['email'],
            'phone': data.get('phone'),
            'address': data.get('address'),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        })
    except Exception as e:
        logging.error(f"Error creating parent: {str(e)}")
        return jsonify({'error': f'Failed to create parent: {str(e)}'}), 500

@app.route('/children', methods=['POST'])
def create_child():
    """Create a new child"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        required_fields = ['parent_id', 'name', 'date_of_birth']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        child_id = str(uuid.uuid4())

        with get_db_connection() as conn:
            conn.execute(text('''
                INSERT INTO children (id, parent_id, name, date_of_birth, gender, medical_history)
                VALUES (:id, :parent_id, :name, :date_of_birth, :gender, :medical_history)
            '''), {
                'id': child_id,
                'parent_id': data['parent_id'],
                'name': data['name'],
                'date_of_birth': data['date_of_birth'],
                'gender': data.get('gender'),
                'medical_history': json.dumps(data.get('medical_history', {}))
            })
            conn.commit()

        logging.info(f"Created child: {child_id}")
        return jsonify({
            'id': child_id,
            'parent_id': data['parent_id'],
            'name': data['name'],
            'date_of_birth': data['date_of_birth'],
            'gender': data.get('gender'),
            'medical_history': data.get('medical_history', {}),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        })
    except Exception as e:
        logging.error(f"Error creating child: {str(e)}")
        return jsonify({'error': f'Failed to create child: {str(e)}'}), 500

@app.route('/appointments', methods=['POST'])
def create_appointment():
    """Create a new appointment"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        required_fields = ['child_id', 'vaccine_type', 'appointment_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        appointment_id = str(uuid.uuid4())

        with get_db_connection() as conn:
            conn.execute(text('''
                INSERT INTO appointments (id, child_id, vaccine_type, appointment_date, notes)
                VALUES (:id, :child_id, :vaccine_type, :appointment_date, :notes)
            '''), {
                'id': appointment_id,
                'child_id': data['child_id'],
                'vaccine_type': data['vaccine_type'],
                'appointment_date': data['appointment_date'],
                'notes': data.get('notes')
            })
            conn.commit()

        logging.info(f"Created appointment: {appointment_id}")
        return jsonify({
            'id': appointment_id,
            'child_id': data['child_id'],
            'vaccine_type': data['vaccine_type'],
            'appointment_date': data['appointment_date'],
            'status': 'scheduled',
            'notes': data.get('notes'),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        })
    except Exception as e:
        logging.error(f"Error creating appointment: {str(e)}")
        return jsonify({'error': f'Failed to create appointment: {str(e)}'}), 500

@app.route('/appointments', methods=['GET'])
def list_appointments():
    """List appointments"""
    try:
        with get_db_connection() as conn:
            result = conn.execute(text('''
                SELECT a.*, c.name as child_name, p.name as parent_name
                FROM appointments a
                JOIN children c ON a.child_id = c.id
                JOIN parents p ON c.parent_id = p.id
                ORDER BY a.appointment_date
            '''))

            appointments = result.fetchall()

            # Convert rows to dictionaries
            result_list = []
            for appointment in appointments:
                result_list.append({
                    'id': appointment[0],
                    'child_id': appointment[1],
                    'vaccine_type': appointment[2],
                    'appointment_date': appointment[3],
                    'status': appointment[4],
                    'notes': appointment[5],
                    'created_at': appointment[6],
                    'updated_at': appointment[7],
                    'child_name': appointment[8],
                    'parent_name': appointment[9]
                })

            return jsonify(result_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Helper functions
def process_chat_message(message, user_id):
    """Process chat message and return response"""
    try:
        # Call the Node.js medical API
        response = requests.post('http://localhost:3001/api/chat', json={'message': message}, timeout=10)

        if response.status_code == 200:
            data = response.json()
            return data.get('content', 'I apologize, but I couldn\'t process your request properly.')
        else:
            return f'Error: Unable to connect to medical service (HTTP {response.status_code})'
    except requests.exceptions.RequestException as e:
        return f'Error: Unable to connect to medical service - {str(e)}'

def analyze_prescription_text(text):
    """Analyze prescription text"""
    # Simple analysis - can be expanded
    return {
        'medicines': [],
        'conditions': [],
        'specialists': []
    }

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
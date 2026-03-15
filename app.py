from fastapi import FastAPI, HTTPException, Depends, status, Header, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, validator
from typing import Optional, List, Dict, Any
import google.generativeai as genai
from openai import OpenAI
from dotenv import load_dotenv
import os
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import csv

# Database imports
import json
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import os

# Celery imports
from celery import Celery

# Load environment variables
load_dotenv()

# Authentication configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Celery configuration - optional if Redis not available
try:
    celery_app = Celery(
        "medical_chatbot",
        broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
        backend=os.getenv("REDIS_URL", "redis://localhost:6379/0")
    )
    
    celery_app.conf.update(
        task_serializer="json",
        accept_content=["json"],
        result_serializer="json",
        timezone="UTC",
        enable_utc=True,
    )
    celery_available = True
except Exception as e:
    print(f"[INFO] Celery/Redis not available: {e}")
    celery_available = False
    celery_app = None

# Database configuration - MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/medical_chatbot")

try:
    # Attempt to connect to MongoDB
    mongo_client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)
    mongo_client.server_info()  # Test the connection
    db = mongo_client.get_database("medical_chatbot")
    mongodb_available = True
    print("✅ Successfully connected to MongoDB database")
except ConnectionFailure as e:
    print(f"[WARNING] MongoDB connection failed: {e}")
    print("[INFO] Running in demo mode without database")
    mongodb_available = False
    db = None

# FastAPI app
app = FastAPI(title="Medical Chatbot API")

# CORS middleware - allow requests from React development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager for real-time updates
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Connection may be closed
                pass

manager = ConnectionManager()

# Gemini AI configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# OpenAI configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
print(f"[DEBUG] OPENAI_API_KEY set: {bool(OPENAI_API_KEY)}")
print(f"[DEBUG] OPENAI_API_KEY first 20 chars: {OPENAI_API_KEY[:20] if OPENAI_API_KEY else 'None'}")
openai_client = None
if OPENAI_API_KEY:
    try:
        openai_client = OpenAI(api_key=OPENAI_API_KEY)
        print("[INFO] OpenAI client initialized successfully")
    except Exception as e:
        print(f"[ERROR] Failed to initialize OpenAI client: {e}")
else:
    print("[WARNING] OPENAI_API_KEY not found in environment")

# Demo dataset loader (simple CSV-based symptom->disease mapping)
DEMO_DATA = []
try:
    demo_csv_path = os.path.join(os.path.dirname(__file__), 'train_data_chatbot.csv')
    if os.path.exists(demo_csv_path):
        with open(demo_csv_path, newline='', encoding='utf-8') as f:
            reader = csv.reader(f)
            for row in reader:
                if not row or len(row) < 2:
                    continue
                symptoms_text = row[0].strip().lower()
                disease = row[1].strip().replace(' ', '_')
                # split symptoms into keywords (keep multiword phrases as-is by splitting on commas first)
                phrases = [p.strip() for p in symptoms_text.split(',') if p.strip()]
                # also break phrases by spaces to catch single-word matches
                keywords = []
                for p in phrases:
                    keywords.extend([k.strip() for k in p.split(' ') if k.strip()])
                DEMO_DATA.append({
                    'phrases': phrases,
                    'keywords': list(set(keywords)),
                    'disease': disease
                })
    else:
        print(f"[INFO] Demo dataset not found at {demo_csv_path}")
except Exception as _e:
    print(f"[WARNING] Could not load demo dataset: {_e}")

def generate_demo_response(message: str) -> str:
    """Generate a simple demo response using the CSV symptom dataset."""
    if not message:
        return "I didn't receive any symptoms. Please describe your symptoms in a few words."

    msg = message.lower()
    best = None
    best_score = 0
    for entry in DEMO_DATA:
        score = 0
        # match multi-word phrases first
        for phrase in entry['phrases']:
            if phrase and phrase in msg:
                score += 2
        # match keywords
        for kw in entry['keywords']:
            if kw and kw in msg:
                score += 1
        if score > best_score:
            best_score = score
            best = entry

    if best and best_score > 0:
        disease = best['disease'].replace('_', ' ')
        response = (
            f"Based on the symptoms you described, this may be consistent with '{disease}'. "
            "This is a preliminary suggestion from a demo dataset and not a diagnosis. "
            "If symptoms are severe or worsening, please seek medical attention. "
            "For more accuracy, provide specific symptoms, duration, and any relevant medical history."
        )
        return response

    # fallback generic demo reply
    return (
        "I couldn't find a close match in the demo dataset. "
        "Common possibilities include viral infections (flu, cold), digestive issues, or minor injuries. "
        "If you're concerned, consult a healthcare professional."
    )

# Pydantic models
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    timestamp: str

class UserCreate(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    created_at: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Medical Case Models
class MedicalCaseCreate(BaseModel):
    title: str
    description: str
    symptoms: List[str]
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    status: str = "open"

class MedicalCaseResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: str
    symptoms: List[str]
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    status: str
    created_at: str
    updated_at: str

# Agent Team Models
class AgentCreate(BaseModel):
    name: str
    role: str
    specialty: str
    status: str = "available"

class AgentResponse(BaseModel):
    id: str
    name: str
    role: str
    specialty: str
    status: str
    created_at: str

# Vaccine Appointment Models
class VaccineAppointmentCreate(BaseModel):
    vaccine_name: str
    appointment_date: str
    location: str
    notes: Optional[str] = None

class VaccineAppointmentResponse(BaseModel):
    id: str
    user_id: str
    vaccine_name: str
    appointment_date: str
    location: str
    status: str
    notes: Optional[str] = None
    created_at: str

# Medication Models
class MedicationCreate(BaseModel):
    name: str
    dosage: str
    frequency: str
    start_date: str
    end_date: Optional[str] = None
    notes: Optional[str] = None

class MedicationResponse(BaseModel):
    id: str
    user_id: str
    name: str
    dosage: str
    frequency: str
    start_date: str
    end_date: Optional[str] = None
    status: str
    notes: Optional[str] = None
    created_at: str

# Questionnaire Models
class QuestionnaireCreate(BaseModel):
    title: str
    questions: List[dict]
    responses: Optional[dict] = None

class QuestionnaireResponse(BaseModel):
    id: str
    user_id: str
    title: str
    questions: List[dict]
    responses: Optional[dict] = None
    completed: bool = False
    created_at: str

# Database dependency - MongoDB connection
def get_db():
    """Get MongoDB database connection"""
    if mongodb_available:
        return db
    else:
        return None

# Authentication functions
def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password"""
    return pwd_context.hash(password)

def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    # Demo mode - return mock user (MongoDB removed)
    return {
        "_id": user_id,
        "email": payload.get("email", "demo@example.com"),
        "id": user_id
    }


# Celery tasks - only define if Celery is available
if celery_available and celery_app:
    @celery_app.task
    def process_chat_message_async(message: str, user_id: int):
        """Process chat message asynchronously"""
        # This would handle heavy processing like file uploads, complex AI analysis, etc.
        # For now, just simulate processing
        import time
        time.sleep(2)  # Simulate processing time
        return f"Processed message for user {user_id}: {message[:50]}..."

    @celery_app.task
    def send_notification_async(user_email: str, message: str):
        """Send notification asynchronously"""
        # This would handle email/SMS sending
        import time
        time.sleep(1)  # Simulate sending time
        print(f"Notification sent to {user_email}: {message}")
else:
    # Dummy functions if Celery not available
    def process_chat_message_async(message: str, user_id: int):
        """Dummy async processing"""
        pass
    
    def send_notification_async(user_email: str, message: str):
        """Dummy notification sending"""
        pass


# Authentication routes
@app.post("/auth/login", response_model=Token)
async def login(user_credentials: UserLogin):
    """Authenticate user and return JWT token"""
    # Demo mode - accept any credentials (MongoDB removed)
    access_token = create_access_token(data={"sub": user_credentials.email, "email": user_credentials.email})
    return Token(access_token=access_token, token_type="bearer")

# Also support the /api/auth/login endpoint for compatibility with frontend proxy
class UserLoginAPI(BaseModel):
    email: str
    password: str

class UserSignupAPI(BaseModel):
    email: str
    password: str
    name: str

@app.post("/api/auth/login")
async def api_login(user_credentials: UserLoginAPI):
    """API login endpoint - compatible with frontend proxy"""
    print(f"[INFO] Login attempt for: {user_credentials.email}")
    # Demo mode - accept any credentials
    access_token = create_access_token(data={"sub": user_credentials.email, "email": user_credentials.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "email": user_credentials.email,
            "name": user_credentials.email.split('@')[0]
        }
    }

@app.post("/api/auth/signup")
async def api_signup(user_data: UserSignupAPI):
    """API signup endpoint - compatible with frontend proxy"""
    print(f"[INFO] Signup attempt for: {user_data.email}")
    # Demo mode - accept any registration
    access_token = create_access_token(data={"sub": user_data.email, "email": user_data.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "email": user_data.email,
            "name": user_data.name
        }
    }

@app.post("/auth/register", response_model=UserResponse)
async def register(user: UserCreate):
    """Register a new user"""
    # Demo mode - always succeed (MongoDB removed)
    user_id = user.email
    return UserResponse(
        id=user_id,
        email=user.email,
        created_at=datetime.utcnow().isoformat()
    )


# Protected routes (simplified without database)
@app.post("/chat", response_model=ChatResponse)
async def chat_with_ai(
    chat_request: ChatRequest,
    current_user=Depends(get_current_user)
):
    """Chat with AI using OpenAI or Gemini"""
    try:
        # Try OpenAI first if available
        print(f"[DEBUG] openai_client is set: {openai_client is not None}")
        if openai_client:
            try:
                print(f"[DEBUG] Calling OpenAI API with message: {chat_request.message[:50]}...")
                response = openai_client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {
                            "role": "system",
                            "content": "You are a helpful medical assistant. Provide accurate, general health information. Always include a disclaimer that this is not a substitute for professional medical advice."
                        },
                        {
                            "role": "user",
                            "content": chat_request.message
                        }
                    ],
                    temperature=0.7,
                    max_tokens=500
                )
                response_text = response.choices[0].message.content
                print(f"[INFO] OpenAI response received: {response_text[:100]}...")
                response_text += "\n\n**Disclaimer:** This is for informational purposes only and should not replace professional medical advice. Please consult a healthcare provider for proper diagnosis and treatment."
                
                # Trigger background task for processing (if Celery available)
                try:
                    if celery_available:
                        process_chat_message_async.delay(chat_request.message, current_user["_id"])
                except Exception as te:
                    print(f"[INFO] Background task not triggered: {te}")
                
                return ChatResponse(
                    response=response_text,
                    timestamp=datetime.now().isoformat()
                )
            except Exception as oe:
                print(f"[ERROR] OpenAI error: {str(oe)}")
                print(f"[ERROR] OpenAI error type: {type(oe).__name__}")
                # Fall through to fallback
        else:
            print("[WARNING] OpenAI client is None - will use demo dataset")
        
        # Fallback to demo dataset if no OpenAI or if it fails
        print(f"[DEBUG] Using demo dataset for message: {chat_request.message[:50]}...")
        response_text = generate_demo_response(chat_request.message)
        print(f"[DEBUG] Demo response: {response_text[:100]}...")
        
        # Trigger background task for processing (if Celery available)
        try:
            if celery_available:
                process_chat_message_async.delay(chat_request.message, current_user["_id"])
        except Exception as te:
            print(f"[INFO] Background task not triggered: {te}")

        return ChatResponse(
            response=response_text,
            timestamp=datetime.now().isoformat()
        )

    except Exception as e:
        # Gracefully handle quota / rate-limit errors from Gemini and provide a friendly fallback
        err_text = str(e)
        low = err_text.lower()
        if (
            'quota' in low or 'exceed' in low or 'rate limit' in low or '429' in low
            or 'resourceexhausted' in low
        ):
            fallback = (
                "AI service quota has been exceeded or rate-limited. "
                "The AI model is temporarily unavailable. You can either wait and try again later, "
                "or run the app in demo mode by unsetting the GEMINI_API_KEY environment variable."
            )
            # Log original error for diagnostics
            print(f"[WARNING] Gemini quota/rate-limit error: {err_text}")

            return ChatResponse(
                response=fallback,
                timestamp=datetime.now().isoformat()
            )

        # Unknown error: return 500 for visibility
        raise HTTPException(status_code=500, detail=f"Chat service error: {err_text}")

@app.get("/chat-history")
async def get_chat_history(
    current_user = Depends(get_current_user)
):
    """Get chat history for current user (returns empty for demo)"""
    # Return empty history for demo purposes
    return {
        "user_id": current_user["_id"],
        "messages": []
    }


# WebSocket endpoint for real-time vaccine appointment updates
@app.websocket("/ws/appointments")
async def websocket_appointments(websocket: WebSocket):
    """WebSocket endpoint for real-time vaccine appointment updates"""
    await manager.connect(websocket)
    try:
        # Simulate sending initial appointment data
        await websocket.send_json({
            "type": "appointment_update",
            "data": {
                "appointments": [
                    {"id": 1, "vaccine": "Pfizer", "date": "2025-02-15", "location": "City Clinic"},
                    {"id": 2, "vaccine": "Moderna", "date": "2025-02-20", "location": "Downtown Hospital"},
                ]
            }
        })
        
        while True:
            data = await websocket.receive_text()
            # Echo received messages or process them
            await websocket.send_json({
                "type": "acknowledgment",
                "message": f"Received: {data}"
            })
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        manager.disconnect(websocket)


# Medical Cases Endpoints
@app.post("/medical-cases", response_model=MedicalCaseResponse)
async def create_medical_case(
    case_data: MedicalCaseCreate,
    current_user=Depends(get_current_user)
):
    """Create a new medical case"""
    if not mongodb_available:
        # Demo mode - return mock response
        case_id = "demo_case_" + str(datetime.utcnow().timestamp())
        return MedicalCaseResponse(
            id=case_id,
            user_id=current_user["_id"],
            title=case_data.title,
            description=case_data.description,
            symptoms=case_data.symptoms,
            diagnosis=case_data.diagnosis,
            treatment=case_data.treatment,
            status=case_data.status,
            created_at=datetime.utcnow().isoformat(),
            updated_at=datetime.utcnow().isoformat()
        )

    # Production mode - MongoDB operations
    try:
        medical_cases_collection = db["medical_cases"]

        # Create medical case document
        case_document = {
            "user_id": current_user["_id"],
            "title": case_data.title,
            "description": case_data.description,
            "symptoms": case_data.symptoms,
            "diagnosis": case_data.diagnosis,
            "treatment": case_data.treatment,
            "status": case_data.status,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }

        # Insert into MongoDB
        result = medical_cases_collection.insert_one(case_document)
        case_id = str(result.inserted_id)

        return MedicalCaseResponse(
            id=case_id,
            user_id=current_user["_id"],
            title=case_data.title,
            description=case_data.description,
            symptoms=case_data.symptoms,
            diagnosis=case_data.diagnosis,
            treatment=case_data.treatment,
            status=case_data.status,
            created_at=datetime.utcnow().isoformat(),
            updated_at=datetime.utcnow().isoformat()
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create medical case: {str(e)}"
        )

# Medical Case Endpoint (singular) for compatibility with tests
class MedicalCaseSingular(BaseModel):
    symptoms: str
    age: Optional[int] = None
    gender: Optional[str] = None
    medical_history: Optional[List[str]] = None
    current_medications: Optional[List[str]] = None
    vital_signs: Optional[Dict[str, Any]] = None

@app.post("/medical-case")
async def create_medical_case_singular(
    case_data: MedicalCaseSingular
):
    """Create a new medical case (singular endpoint for test compatibility)"""
    if not mongodb_available:
        # Demo mode - return mock response
        case_id = "demo_case_" + str(datetime.utcnow().timestamp())
        return {
            "case_id": case_id,
            "patient_symptoms": case_data.symptoms,
            "patient_age": case_data.age,
            "patient_gender": case_data.gender,
            "medical_history": case_data.medical_history or [],
            "current_medications": case_data.current_medications or [],
            "vital_signs": case_data.vital_signs or {},
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }

    # MongoDB code removed - using demo mode only
    case_id = "demo_case_" + str(datetime.utcnow().timestamp())
    return {
        "case_id": case_id,
        "patient_symptoms": case_data.symptoms,
        "patient_age": case_data.age,
        "patient_gender": case_data.gender,
        "medical_history": case_data.medical_history or [],
        "current_medications": case_data.current_medications or [],
        "vital_signs": case_data.vital_signs or {},
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }

@app.get("/medical-case/{case_id}")
async def get_medical_case_singular(case_id: str):
    """Get a specific medical case (singular endpoint for test compatibility)"""
    if not mongodb_available:
        # Demo mode - return mock response
        return {
            "case_id": case_id,
            "patient_symptoms": "fever, headache, and fatigue for 3 days",
            "patient_age": 35,
            "patient_gender": "female",
            "medical_history": ["diabetes", "hypertension"],
            "current_medications": ["metformin", "lisinopril"],
            "vital_signs": {
                "temperature": "101.2",
                "heart_rate": "85",
                "blood_pressure_systolic": "140",
                "blood_pressure_diastolic": "90"
            },
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }

    # Demo mode - return mock response (MongoDB removed)
    return {
        "case_id": case_id,
        "patient_symptoms": "fever, headache, and fatigue for 3 days",
        "patient_age": 35,
        "patient_gender": "female",
        "medical_history": ["diabetes", "hypertension"],
        "current_medications": ["metformin", "lisinopril"],
        "vital_signs": {
            "temperature": "101.2",
            "heart_rate": "85",
            "blood_pressure_systolic": "140",
            "blood_pressure_diastolic": "90"
        },
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }

# Doctor's Dashboard Endpoints
@app.get("/doctor/patients")
async def get_doctor_patients():
    """Get all patients for doctor's dashboard"""
    if not mongodb_available:
        # Demo mode - return mock response
        return [
            {
                "case_id": "case_1",
                "patient_symptoms": "fever, headache, and fatigue for 3 days",
                "patient_age": 35,
                "patient_gender": "female",
                "medical_history": ["diabetes", "hypertension"],
                "current_medications": ["metformin", "lisinopril"],
                "vital_signs": {
                    "temperature": "101.2",
                    "heart_rate": "85",
                    "blood_pressure_systolic": "140",
                    "blood_pressure_diastolic": "90"
                },
                "consultation_status": "pending",
                "consultation_type": "video",
                "doctor_notes": "",
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            }
        ]

    # Demo mode - return mock response (MongoDB removed)
    return [
        {
            "case_id": "case_1",
            "patient_symptoms": "fever, headache, and fatigue for 3 days",
            "patient_age": 35,
            "patient_gender": "female",
            "medical_history": ["diabetes", "hypertension"],
            "current_medications": ["metformin", "lisinopril"],
            "vital_signs": {
                "temperature": "101.2",
                "heart_rate": "85",
                "blood_pressure_systolic": "140",
                "blood_pressure_diastolic": "90"
            },
            "consultation_status": "pending",
            "consultation_type": "video",
            "doctor_notes": "",
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
    ]

@app.put("/doctor/patients/{case_id}")
async def update_patient_consultation(case_id: str, update_data: dict):
    """Update patient consultation details"""
    if not mongodb_available:
        # Demo mode - return mock response
        return {
            "case_id": case_id,
            "consultation_status": update_data.get("consultation_status", "pending"),
            "consultation_type": update_data.get("consultation_type", "video"),
            "doctor_notes": update_data.get("doctor_notes", ""),
            "doctor_name": update_data.get("doctor_name", "Dr. Sarah Johnson"),
            "consultation_date": update_data.get("consultation_date", datetime.utcnow().isoformat()),
            "updated_at": datetime.utcnow().isoformat()
        }

    # Demo mode - return mock response (MongoDB removed)
    return {
        "case_id": case_id,
        "consultation_status": update_data.get("consultation_status", "pending"),
        "consultation_type": update_data.get("consultation_type", "video"),
        "doctor_notes": update_data.get("doctor_notes", ""),
        "doctor_name": update_data.get("doctor_name", "Dr. Sarah Johnson"),
        "consultation_date": update_data.get("consultation_date", datetime.utcnow().isoformat()),
        "updated_at": datetime.utcnow().isoformat()
    }

@app.get("/doctor/patients/{case_id}")
async def get_patient_details(case_id: str):
    """Get detailed information for a specific patient"""
    if not mongodb_available:
        # Demo mode - return mock response
        return {
            "case_id": case_id,
            "patient_symptoms": "fever, headache, and fatigue for 3 days",
            "patient_age": 35,
            "patient_gender": "female",
            "medical_history": ["diabetes", "hypertension"],
            "current_medications": ["metformin", "lisinopril"],
            "vital_signs": {
                "temperature": "101.2",
                "heart_rate": "85",
                "blood_pressure_systolic": "140",
                "blood_pressure_diastolic": "90"
            },
            "consultation_status": "completed",
            "consultation_type": "video",
            "doctor_notes": "Patient consultation completed via video call. Prescribed medication and follow-up scheduled.",
            "doctor_name": "Dr. Sarah Johnson",
            "final_diagnosis": "Viral infection with secondary bacterial infection",
            "treatment_plan": "Antibiotics, rest, hydration, and follow-up in 7 days",
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }

    # Demo mode - return mock response (MongoDB removed)
    return {
        "case_id": case_id,
        "patient_symptoms": "fever, headache, and fatigue for 3 days",
        "patient_age": 35,
        "patient_gender": "female",
        "medical_history": ["diabetes", "hypertension"],
        "current_medications": ["metformin", "lisinopril"],
        "vital_signs": {
            "temperature": "101.2",
            "heart_rate": "85",
            "blood_pressure_systolic": "140",
            "blood_pressure_diastolic": "90"
        },
        "consultation_status": "completed",
        "consultation_type": "video",
        "doctor_notes": "Patient consultation completed via video call. Prescribed medication and follow-up scheduled.",
        "doctor_name": "Dr. Sarah Johnson",
        "final_diagnosis": "Viral infection with secondary bacterial infection",
        "treatment_plan": "Antibiotics, rest, hydration, and follow-up in 7 days",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }

@app.get("/medical-cases", response_model=List[MedicalCaseResponse])
async def get_medical_cases(
    current_user=Depends(get_current_user)
):
    """Get all medical cases for current user"""
    if not mongodb_available:
        # Demo mode - return empty list
        return []

    # Production mode - MongoDB operations
    try:
        medical_cases_collection = db["medical_cases"]
        cases = list(medical_cases_collection.find({"user_id": current_user["_id"]}))

        return [
            MedicalCaseResponse(
                id=str(case["_id"]),
                user_id=case["user_id"],
                title=case["title"],
                description=case["description"],
                symptoms=case["symptoms"],
                diagnosis=case.get("diagnosis"),
                treatment=case.get("treatment"),
                status=case["status"],
                created_at=case["created_at"],
                updated_at=case["updated_at"]
            ) for case in cases
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve medical cases: {str(e)}"
        )

@app.put("/medical-cases/{case_id}", response_model=MedicalCaseResponse)
async def update_medical_case(
    case_id: str,
    case_data: MedicalCaseCreate,
    current_user=Depends(get_current_user)
):
    """Update a medical case"""
    if not mongodb_available:
        # Demo mode - return updated mock response
        return MedicalCaseResponse(
            id=case_id,
            user_id=current_user["_id"],
            title=case_data.title,
            description=case_data.description,
            symptoms=case_data.symptoms,
            diagnosis=case_data.diagnosis,
            treatment=case_data.treatment,
            status=case_data.status,
            created_at=datetime.utcnow().isoformat(),
            updated_at=datetime.utcnow().isoformat()
        )

    # Demo mode - return updated mock response (MongoDB removed)
    return MedicalCaseResponse(
        id=case_id,
        user_id=current_user["_id"],
        title=case_data.title,
        description=case_data.description,
        symptoms=case_data.symptoms,
        diagnosis=case_data.diagnosis,
        treatment=case_data.treatment,
        status=case_data.status,
        created_at=datetime.utcnow().isoformat(),
        updated_at=datetime.utcnow().isoformat()
    )

# Agent Team Endpoints
@app.post("/agent-team", response_model=AgentResponse)
async def create_agent(
    agent_data: AgentCreate,
    current_user=Depends(get_current_user)
):
    """Create a new agent"""
    if not mongodb_available:
        # Demo mode - return mock response
        agent_id = "demo_agent_" + str(datetime.utcnow().timestamp())
        return AgentResponse(
            id=agent_id,
            name=agent_data.name,
            role=agent_data.role,
            specialty=agent_data.specialty,
            status=agent_data.status,
            created_at=datetime.utcnow().isoformat()
        )

    # MongoDB code removed - using demo mode only
    agent_id = "demo_agent_" + str(datetime.utcnow().timestamp())
    return AgentResponse(
        id=agent_id,
        name=agent_data.name,
        role=agent_data.role,
        specialty=agent_data.specialty,
        status=agent_data.status,
        created_at=datetime.utcnow().isoformat()
    )

@app.get("/agent-team", response_model=List[AgentResponse])
async def get_agents():
    """Get all agents"""
    if not mongodb_available:
        # Demo mode - return sample agents
        return [
            AgentResponse(
                id="demo_agent_1",
                name="Dr. Sarah Johnson",
                role="Medical Specialist",
                specialty="Internal Medicine",
                status="available",
                created_at=datetime.utcnow().isoformat()
            ),
            AgentResponse(
                id="demo_agent_2",
                name="Dr. Michael Chen",
                role="Diagnostic Assistant",
                specialty="Radiology",
                status="available",
                created_at=datetime.utcnow().isoformat()
            )
        ]

    # Demo mode - return sample agents (MongoDB removed)
    return [
        AgentResponse(
            id="demo_agent_1",
            name="Dr. Sarah Johnson",
            role="Medical Specialist",
            specialty="Internal Medicine",
            status="available",
            created_at=datetime.utcnow().isoformat()
        ),
        AgentResponse(
            id="demo_agent_2",
            name="Dr. Michael Chen",
            role="Diagnostic Assistant",
            specialty="Radiology",
            status="available",
            created_at=datetime.utcnow().isoformat()
        )
    ]

@app.get("/agent-team/status")
async def get_agent_team_status():
    """Get agent team status"""
    if not mongodb_available:
        # Demo mode - return mock status
        return {
            "total_agents": 2,
            "available_agents": 2,
            "agents": [
                AgentResponse(
                    id="demo_agent_1",
                    name="Dr. Sarah Johnson",
                    role="Medical Specialist",
                    specialty="Internal Medicine",
                    status="available",
                    created_at=datetime.utcnow().isoformat()
                ),
                AgentResponse(
                    id="demo_agent_2",
                    name="Dr. Michael Chen",
                    role="Diagnostic Assistant",
                    specialty="Radiology",
                    status="available",
                    created_at=datetime.utcnow().isoformat()
                )
            ]
        }

    # MongoDB code removed - using demo mode only
    return {
        "total_agents": 2,
        "available_agents": 2,
        "agents": [
            AgentResponse(
                id="demo_agent_1",
                name="Dr. Sarah Johnson",
                role="Medical Specialist",
                specialty="Internal Medicine",
                status="available",
                created_at=datetime.utcnow().isoformat()
            ),
            AgentResponse(
                id="demo_agent_2",
                name="Dr. Michael Chen",
                role="Diagnostic Assistant",
                specialty="Radiology",
                status="available",
                created_at=datetime.utcnow().isoformat()
            )
        ]
    }

# Vaccine Appointments Endpoints
@app.post("/vaccine-appointments", response_model=VaccineAppointmentResponse)
async def create_vaccine_appointment(
    appointment_data: VaccineAppointmentCreate,
    current_user=Depends(get_current_user)
):
    """Create a new vaccine appointment"""
    if not mongodb_available:
        # Demo mode - return mock response
        appointment_id = "demo_appt_" + str(datetime.utcnow().timestamp())
        return VaccineAppointmentResponse(
            id=appointment_id,
            user_id=current_user["_id"],
            vaccine_name=appointment_data.vaccine_name,
            appointment_date=appointment_data.appointment_date,
            location=appointment_data.location,
            status="scheduled",
            notes=appointment_data.notes,
            created_at=datetime.utcnow().isoformat()
        )

    # MongoDB code removed - using demo mode only
    appointment_id = "demo_appt_" + str(datetime.utcnow().timestamp())
    return VaccineAppointmentResponse(
        id=appointment_id,
        user_id=current_user["_id"],
        vaccine_name=appointment_data.vaccine_name,
        appointment_date=appointment_data.appointment_date,
        location=appointment_data.location,
        status="scheduled",
        notes=appointment_data.notes,
        created_at=datetime.utcnow().isoformat()
    )

@app.get("/vaccine-appointments", response_model=List[VaccineAppointmentResponse])
async def get_vaccine_appointments(
    current_user=Depends(get_current_user)
):
    """Get all vaccine appointments for current user"""
    if not mongodb_available:
        # Demo mode - return sample appointments
        return [
            VaccineAppointmentResponse(
                id="demo_appt_1",
                user_id=current_user["_id"],
                vaccine_name="COVID-19 Vaccine",
                appointment_date="2025-12-01T10:00:00Z",
                location="City Medical Center",
                status="scheduled",
                notes="Bring ID and insurance card",
                created_at=datetime.utcnow().isoformat()
            )
        ]

    # MongoDB code removed - using demo mode only
    return [
        VaccineAppointmentResponse(
            id="demo_appt_1",
            user_id=current_user["_id"],
            vaccine_name="COVID-19 Vaccine",
            appointment_date="2025-12-01T10:00:00Z",
            location="City Medical Center",
            status="scheduled",
            notes="Bring ID and insurance card",
            created_at=datetime.utcnow().isoformat()
        )
    ]

@app.put("/vaccine-appointments/{appointment_id}")
async def update_appointment_status(
    appointment_id: str,
    status: str,
    current_user=Depends(get_current_user)
):
    """Update appointment status"""
    if not mongodb_available:
        # Demo mode - always succeed
        return {"message": "Appointment status updated"}

    # MongoDB code removed - using demo mode only
    return {"message": "Appointment status updated"}

# Medication Manager Endpoints
@app.post("/medications")
async def create_medication(
    medication_data: MedicationCreate,
    current_user=Depends(get_current_user)
):
    """Create a new medication"""
    if not mongodb_available:
        # Demo mode - return mock response
        medication_id = "demo_med_" + str(datetime.utcnow().timestamp())
        return {
            "id": medication_id,
            "user_id": "default",  # Use default user for demo mode
            "name": medication_data.name,
            "dosage": medication_data.dosage,
            "frequency": medication_data.frequency,
            "start_date": medication_data.start_date,
            "end_date": medication_data.end_date,
            "status": "active",
            "notes": medication_data.notes,
            "created_at": datetime.utcnow().isoformat()
        }

# Demo medication endpoint (no auth required)
@app.post("/medications/demo")
async def create_medication_demo(medication_data: MedicationCreate):
    """Create a medication in demo mode (no authentication required)"""
    medication_id = "demo_med_" + str(datetime.utcnow().timestamp())
    return {
        "id": medication_id,
        "user_id": "default",
        "name": medication_data.name,
        "dosage": medication_data.dosage,
        "frequency": medication_data.frequency,
        "start_date": medication_data.start_date,
        "end_date": medication_data.end_date,
        "status": "active",
        "notes": medication_data.notes,
        "created_at": datetime.utcnow().isoformat()
    }

    # MongoDB code removed - using demo mode only
    medication_id = "demo_med_" + str(datetime.utcnow().timestamp())
    return MedicationResponse(
        id=medication_id,
        user_id=current_user["_id"],
        name=medication_data.name,
        dosage=medication_data.dosage,
        frequency=medication_data.frequency,
        start_date=medication_data.start_date,
        end_date=medication_data.end_date,
        status="active",
        notes=medication_data.notes,
        created_at=datetime.utcnow().isoformat()
    )

@app.get("/medications", response_model=List[MedicationResponse])
async def get_medications(
    current_user=Depends(get_current_user)
):
    """Get all medications for current user"""
    if not mongodb_available:
        # Demo mode - return sample medications
        return [
            MedicationResponse(
                id="demo_med_1",
                user_id=current_user["_id"],
                name="Aspirin",
                dosage="81mg",
                frequency="Once daily",
                start_date="2025-01-01",
                end_date=None,
                status="active",
                notes="Take with food",
                created_at=datetime.utcnow().isoformat()
            )
        ]

    # MongoDB code removed - using demo mode only
    return [
        MedicationResponse(
            id="demo_med_1",
            user_id=current_user["_id"],
            name="Aspirin",
            dosage="81mg",
            frequency="Once daily",
            start_date="2025-01-01",
            end_date=None,
            status="active",
            notes="Take with food",
            created_at=datetime.utcnow().isoformat()
        )
    ]

@app.put("/medications/{medication_id}")
async def update_medication_status(
    medication_id: str,
    status: str,
    current_user=Depends(get_current_user)
):
    """Update medication status"""
    if not mongodb_available:
        # Demo mode - always succeed
        return {"message": "Medication status updated"}

    # MongoDB code removed - using demo mode only
    return {"message": "Medication status updated"}

# Questionnaire Endpoints
@app.post("/questionnaires", response_model=QuestionnaireResponse)
async def create_questionnaire(
    questionnaire_data: QuestionnaireCreate,
    current_user=Depends(get_current_user)
):
    """Create a new questionnaire"""
    if not mongodb_available:
        # Demo mode - return mock response
        questionnaire_id = "demo_questionnaire_" + str(datetime.utcnow().timestamp())
        return QuestionnaireResponse(
            id=questionnaire_id,
            user_id=current_user["_id"],
            title=questionnaire_data.title,
            questions=questionnaire_data.questions,
            responses=questionnaire_data.responses,
            completed=False,
            created_at=datetime.utcnow().isoformat()
        )

    # MongoDB code removed - using demo mode only
    questionnaire_id = "demo_questionnaire_" + str(datetime.utcnow().timestamp())
    return QuestionnaireResponse(
        id=questionnaire_id,
        user_id=current_user["_id"],
        title=questionnaire_data.title,
        questions=questionnaire_data.questions,
        responses=questionnaire_data.responses,
        completed=False,
        created_at=datetime.utcnow().isoformat()
    )

@app.get("/questionnaires", response_model=List[QuestionnaireResponse])
async def get_questionnaires(
    current_user=Depends(get_current_user)
):
    """Get all questionnaires for current user"""
    if not mongodb_available:
        # Demo mode - return sample questionnaire
        return [
            QuestionnaireResponse(
                id="demo_questionnaire_1",
                user_id=current_user["_id"],
                title="Health Assessment",
                questions=[
                    {"id": "q1", "text": "How often do you exercise?", "type": "multiple_choice", "options": ["Daily", "Weekly", "Monthly", "Never"]},
                    {"id": "q2", "text": "Do you smoke?", "type": "yes_no"}
                ],
                responses=None,
                completed=False,
                created_at=datetime.utcnow().isoformat()
            )
        ]

    # MongoDB code removed - using demo mode only
    return [
        QuestionnaireResponse(
            id="demo_questionnaire_1",
            user_id=current_user["_id"],
            title="Health Assessment",
            questions=[
                {"id": "q1", "text": "How often do you exercise?", "type": "multiple_choice", "options": ["Daily", "Weekly", "Monthly", "Never"]},
                {"id": "q2", "text": "Do you smoke?", "type": "yes_no"}
            ],
            responses=None,
            completed=False,
            created_at=datetime.utcnow().isoformat()
        )
    ]

@app.put("/questionnaires/{questionnaire_id}")
async def submit_questionnaire_responses(
    questionnaire_id: str,
    responses: dict,
    current_user=Depends(get_current_user)
):
    """Submit responses to a questionnaire"""
    if not mongodb_available:
        # Demo mode - always succeed
        return {"message": "Questionnaire responses submitted"}

    # MongoDB code removed - using demo mode only
    return {"message": "Questionnaire responses submitted"}

# WebSocket for real-time updates
@app.websocket("/ws/appointments")
async def websocket_appointments(websocket: WebSocket, token: str = None):
    """WebSocket endpoint for real-time appointment updates"""
    if not token:
        await websocket.close(code=1008)
        return

    try:
        # Verify token
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")

        await websocket.accept()

        # Demo mode - send sample data (MongoDB removed)
        appointment_data = [
            VaccineAppointmentResponse(
                id="demo_appt_1",
                user_id=user_id,
                vaccine_name="COVID-19 Vaccine",
                appointment_date="2025-12-01T10:00:00Z",
                location="City Medical Center",
                status="scheduled",
                notes="Bring ID and insurance card",
                created_at=datetime.utcnow().isoformat()
            )
        ]

        await websocket.send_json({
            "type": "appointments_update",
            "data": appointment_data
        })

        # Keep connection alive
        while True:
            data = await websocket.receive_text()
            # Handle any client messages if needed

    except WebSocketDisconnect:
        pass
    except Exception as e:
        await websocket.close(code=1011)

# Messaging Endpoints
class MessagingRequest(BaseModel):
    to_number: Optional[str] = None
    to_email: Optional[str] = None
    message: Optional[str] = None
    subject: Optional[str] = None
    body: Optional[str] = None

    @validator('message')
    def validate_message(cls, v, values):
        # If message is not provided, use body as fallback
        if v is None and values.get('body') is not None:
            return values['body']
        return v

# Timeline and Chat Endpoints
class ChatMessageCreate(BaseModel):
    user_id: str
    message: str
    response: str
    message_type: str

class TimelineEvent(BaseModel):
    event_type: str
    title: str
    timestamp: str
    data: Dict[str, Any]

@app.post("/api/chat-messages")
async def create_chat_message(chat_message: ChatMessageCreate):
    """Create a chat message for timeline"""
    print(f"Chat message created: {chat_message.message}")
    return {
        "status": "success",
        "message_id": f"chat_{datetime.now().timestamp()}",
        "user_id": chat_message.user_id,
        "message": chat_message.message,
        "response": chat_message.response,
        "message_type": chat_message.message_type,
        "created_at": datetime.now().isoformat()
    }

@app.post("/symptom-assessments")
async def create_symptom_assessment(assessment_data: dict):
    """Create a symptom assessment"""
    assessment_id = f"assessment_{datetime.now().timestamp()}"
    print(f"Symptom assessment created: {assessment_id}")
    return {
        "id": assessment_id,
        "user_id": assessment_data.get("user_id", "default"),
        "questionnaire_id": assessment_data.get("questionnaire_id"),
        "created_at": datetime.now().isoformat(),
        "status": "created"
    }

@app.post("/symptom-assessments/{assessment_id}/submit")
async def submit_symptom_assessment(assessment_id: str, responses: dict):
    """Submit responses to a symptom assessment"""
    print(f"Symptom assessment submitted: {assessment_id}")
    return {
        "status": "success",
        "assessment_id": assessment_id,
        "responses": responses.get("responses", []),
        "submitted_at": datetime.now().isoformat()
    }

@app.get("/api/timeline/{user_id}")
async def get_timeline(user_id: str):
    """Get timeline data for a user"""
    # Demo mode - return sample timeline data
    return [
        {
            "event_type": "medication",
            "title": "Medication Taken",
            "timestamp": datetime.now().isoformat(),
            "data": {
                "medication_name": "Aspirin",
                "dosage": "81mg"
            }
        },
        {
            "event_type": "chat",
            "title": "Chat Message",
            "timestamp": (datetime.now() - timedelta(hours=1)).isoformat(),
            "data": {
                "message": "I've been having headaches",
                "response": "Headaches can have many causes..."
            }
        }
    ]

@app.post("/api/timeline/{user_id}/filter")
async def filter_timeline(user_id: str, filter_data: dict):
    """Filter timeline data"""
    # Demo mode - return filtered sample data
    event_types = filter_data.get("event_types", [])
    filtered_events = []

    if "medication" in event_types:
        filtered_events.append({
            "event_type": "medication",
            "title": "Medication Taken",
            "timestamp": datetime.now().isoformat(),
            "data": {"medication_name": "Aspirin", "dosage": "81mg"}
        })

    if "chat" in event_types:
        filtered_events.append({
            "event_type": "chat",
            "title": "Chat Message",
            "timestamp": (datetime.now() - timedelta(hours=1)).isoformat(),
            "data": {
                "message": "I've been having headaches",
                "response": "Headaches can have many causes..."
            }
        })

    return filtered_events

@app.post("/send-whatsapp")
async def send_whatsapp(messaging_request: MessagingRequest):
    """Send WhatsApp message (demo mode)"""
    print(f"WhatsApp message to {messaging_request.to_number}: {messaging_request.message}")
    return {
        "status": "mock_success",
        "message": "WhatsApp message would be sent in production mode",
        "to": messaging_request.to_number,
        "content": messaging_request.message
    }

@app.post("/send-email")
async def send_email(messaging_request: MessagingRequest):
    """Send email (demo mode)"""
    # Handle both message and body fields for compatibility
    message_content = messaging_request.message or messaging_request.body or ""
    print(f"Email to {messaging_request.to_email}: {messaging_request.subject}")
    return {
        "status": "mock_success",
        "message": "Email would be sent in production mode",
        "to": messaging_request.to_email,
        "subject": messaging_request.subject,
        "body": message_content
    }

@app.post("/send-sms")
async def send_sms(messaging_request: MessagingRequest):
    """Send SMS (demo mode)"""
    print(f"SMS to {messaging_request.to_number}: {messaging_request.message}")
    return {
        "status": "mock_success",
        "message": "SMS would be sent in production mode",
        "to": messaging_request.to_number,
        "content": messaging_request.message
    }

@app.post("/send-appointment-notifications")
async def send_appointment_notifications(appointment_data: dict):
    """Send appointment notifications (demo mode)"""
    print(f"Appointment notification for {appointment_data.get('patient_name')}")
    return {
        "status": "mock_success",
        "message": "Appointment notifications would be sent in production mode",
        "appointment_id": appointment_data.get("appointment_id"),
        "patient_name": appointment_data.get("patient_name")
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

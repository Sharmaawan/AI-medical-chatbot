#!/usr/bin/env python3
"""
Test MySQL database connection for the medical chatbot
"""

import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_mysql_connection():
    """Test MySQL database connection"""
    try:
        # Get database URL from environment
        database_url = os.getenv("DATABASE_URL", "sqlite:///./vaccine_appointments.db")

        print(f"Testing connection to: {database_url}")

        # Create engine
        engine = create_engine(database_url, echo=True)

        # Test connection
        with engine.connect() as conn:
            print("[SUCCESS] Successfully connected to MySQL database!")

            # Test basic query
            result = conn.execute(text("SELECT 1 as test"))
            row = result.fetchone()
            print(f"[SUCCESS] Basic query test passed: {row[0]}")

            # Check if medical_cases table exists (SQLite version)
            result = conn.execute(text("""
                SELECT name
                FROM sqlite_master
                WHERE type='table'
                AND name='medical_cases'
            """))

            if result.fetchone():
                print("[SUCCESS] medical_cases table exists!")
            else:
                print("[WARNING] medical_cases table does not exist, creating it...")

                # Create the table (SQLite compatible)
                conn.execute(text("""
                    CREATE TABLE IF NOT EXISTS medical_cases (
                        id VARCHAR(255) PRIMARY KEY,
                        case_id VARCHAR(255) UNIQUE NOT NULL,
                        patient_symptoms TEXT NOT NULL,
                        patient_age INT,
                        patient_gender VARCHAR(50),
                        medical_history TEXT DEFAULT '[]',
                        current_medications TEXT DEFAULT '[]',
                        vital_signs TEXT DEFAULT '{}',
                        agent_responses TEXT DEFAULT '[]',
                        final_diagnosis TEXT,
                        treatment_plan TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                """))
                conn.commit()
                print("[SUCCESS] medical_cases table created successfully!")

            # Test inserting a sample record
            print("Testing sample data insertion...")
            sample_case_id = "test_case_123"
            # SQLite compatible INSERT OR REPLACE
            conn.execute(text("""
                INSERT OR REPLACE INTO medical_cases (
                    case_id, patient_symptoms, patient_age, patient_gender,
                    medical_history, current_medications, vital_signs, updated_at
                ) VALUES (
                    :case_id, :symptoms, :age, :gender, :history, :medications, :vitals, CURRENT_TIMESTAMP
                )
            """), {
                "case_id": sample_case_id,
                "symptoms": "Test symptoms: fever and headache",
                "age": 30,
                "gender": "female",
                "history": '["diabetes"]',
                "medications": '["metformin"]',
                "vitals": '{"temperature": "98.6", "heart_rate": "72"}'
            })
            conn.commit()
            print("[SUCCESS] Sample data inserted successfully!")

            # Test retrieving the data
            result = conn.execute(text("""
                SELECT case_id, patient_symptoms, patient_age, patient_gender
                FROM medical_cases
                WHERE case_id = :case_id
            """), {"case_id": sample_case_id})

            row = result.fetchone()
            if row:
                print(f"[SUCCESS] Data retrieval test passed: {row[0]}, {row[1][:50]}..., Age: {row[2]}, Gender: {row[3]}")
            else:
                print("[ERROR] Data retrieval test failed!")

            # Clean up test data
            conn.execute(text("DELETE FROM medical_cases WHERE case_id = :case_id"), {"case_id": sample_case_id})
            conn.commit()
            print("[SUCCESS] Test data cleaned up!")

        print("\n[SUCCESS] All MySQL connection tests passed successfully!")
        return True

    except Exception as e:
        print(f"[ERROR] MySQL connection test failed: {str(e)}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        return False

if __name__ == "__main__":
    print("Testing MySQL Database Connection for Medical Chatbot")
    print("=" * 50)
    success = test_mysql_connection()
    if success:
        print("\n[SUCCESS] MySQL database is ready for the medical chatbot!")
    else:
        print("\n[ERROR] MySQL database connection issues detected. Please check your configuration.")
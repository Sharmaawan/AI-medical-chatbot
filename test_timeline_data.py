#!/usr/bin/env python3
"""
Test script to create sample data for the Health Timeline feature
"""

import requests
import json
from datetime import datetime, timedelta
import random

def create_sample_medications():
    """Create sample medications for timeline testing"""
    medications = [
        {
            "user_id": "default",
            "name": "Aspirin",
            "dosage": "81mg",
            "frequency": "Once daily",
            "times": ["08:00"],
            "start_date": (datetime.now() - timedelta(days=30)).isoformat(),
            "end_date": (datetime.now() + timedelta(days=30)).isoformat(),
            "instructions": "Take with food",
            "total_doses": 60,
            "reminders_enabled": True
        },
        {
            "user_id": "default",
            "name": "Lisinopril",
            "dosage": "10mg",
            "frequency": "Once daily",
            "times": ["09:00"],
            "start_date": (datetime.now() - timedelta(days=15)).isoformat(),
            "instructions": "Take at the same time each day",
            "total_doses": 45,
            "reminders_enabled": True
        }
    ]

    print("Creating sample medications...")
    for med in medications:
        try:
            response = requests.post("http://127.0.0.1:8000/medications/demo", json=med)
            if response.status_code == 200:
                print(f"[SUCCESS] Created medication: {med['name']}")
            else:
                print(f"[ERROR] Failed to create medication: {med['name']} - {response.status_code}")
        except Exception as e:
            print(f"[ERROR] Exception creating medication: {str(e)}")

def create_sample_symptom_assessment():
    """Create a sample symptom assessment"""
    assessment_data = {
        "user_id": "default",
        "questionnaire_id": "550e8400-e29b-41d4-a716-446655440000",  # This might not exist, but let's try
        "responses": [
            {
                "question_id": "550e8400-e29b-41d4-a716-446655440001",
                "response_value": "yes",
                "response_metadata": {}
            }
        ]
    }

    print("Creating sample symptom assessment...")
    try:
        # First create the assessment
        response = requests.post("http://127.0.0.1:8000/symptom-assessments", json={
            "user_id": "default",
            "questionnaire_id": "550e8400-e29b-41d4-a716-446655440000"
        })

        if response.status_code == 200:
            assessment = response.json()
            assessment_id = assessment["id"]
            print(f"[SUCCESS] Created assessment: {assessment_id}")

            # Then submit responses
            submit_data = {
                "responses": [
                    {
                        "question_id": "550e8400-e29b-41d4-a716-446655440001",
                        "response_value": "Mild headache and fatigue",
                        "response_metadata": {}
                    }
                ]
            }

            submit_response = requests.post(f"http://127.0.0.1:8000/symptom-assessments/{assessment_id}/submit", json=submit_data)
            if submit_response.status_code == 200:
                print("[SUCCESS] Submitted assessment responses")
            else:
                print(f"[ERROR] Failed to submit responses: {submit_response.status_code}")
        else:
            print(f"[ERROR] Failed to create assessment: {response.status_code}")
    except Exception as e:
        print(f"[ERROR] Exception creating assessment: {str(e)}")

def create_sample_chat_messages():
    """Create sample chat messages"""
    messages = [
        {
            "user_id": "default",
            "message": "I've been having headaches for the past few days",
            "response": "Headaches can have many causes. Can you tell me more about the pain? Is it throbbing, constant, or does it come and go?",
            "message_type": "text"
        },
        {
            "user_id": "default",
            "message": "The headache is mostly in the front and feels like pressure",
            "response": "Frontal headaches with pressure sensation could be related to tension, sinus issues, or other factors. Have you noticed any other symptoms like nasal congestion, fatigue, or stress?",
            "message_type": "text"
        },
        {
            "user_id": "default",
            "message": "I've also been feeling quite tired lately",
            "response": "Fatigue combined with headaches suggests we should consider several possibilities. I recommend tracking your symptoms and possibly consulting a healthcare provider for a proper evaluation.",
            "message_type": "text"
        }
    ]

    print("Creating sample chat messages...")
    for msg in messages:
        try:
            response = requests.post("http://127.0.0.1:8000/api/chat-messages", json=msg)
            if response.status_code == 200:
                print("[SUCCESS] Created chat message")
            else:
                print(f"[ERROR] Failed to create chat message: {response.status_code}")
        except Exception as e:
            print(f"[ERROR] Exception creating chat message: {str(e)}")

def test_timeline_api():
    """Test the timeline API endpoints"""
    print("\nTesting timeline API...")

    try:
        # Test basic timeline endpoint
        response = requests.get("http://127.0.0.1:8000/api/timeline/default")
        if response.status_code == 200:
            timeline_data = response.json()
            print(f"[SUCCESS] Timeline API returned {len(timeline_data)} events")
            for event in timeline_data[:3]:  # Show first 3 events
                print(f"  - {event['event_type']}: {event['title']}")
        else:
            print(f"[ERROR] Timeline API failed: {response.status_code}")

        # Test filtered timeline
        filter_data = {
            "event_types": ["medication", "chat"],
            "categories": ["medical", "communication"]
        }
        response = requests.post("http://127.0.0.1:8000/api/timeline/default/filter", json=filter_data)
        if response.status_code == 200:
            filtered_data = response.json()
            print(f"[SUCCESS] Filtered timeline API returned {len(filtered_data)} events")
        else:
            print(f"[ERROR] Filtered timeline API failed: {response.status_code}")

    except Exception as e:
        print(f"[ERROR] Exception testing timeline API: {str(e)}")

def main():
    print("Creating sample data for Health Timeline testing")
    print("=" * 50)

    try:
        # Create sample data
        create_sample_medications()
        create_sample_chat_messages()
        create_sample_symptom_assessment()

        # Test the timeline API
        test_timeline_api()

        print("\n[SUCCESS] Sample data creation completed!")
        print("You can now test the Health Timeline feature in the React app.")

    except Exception as e:
        print(f"[ERROR] Test failed: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")

if __name__ == "__main__":
    main()
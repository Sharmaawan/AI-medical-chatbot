#!/usr/bin/env python3
"""
Test script for messaging integration
Tests WhatsApp, Email, and SMS endpoints
"""

import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_whatsapp():
    """Test WhatsApp endpoint"""
    print("\n=== Testing WhatsApp Endpoint ===")

    payload = {
        "to_number": "+1234567890",
        "message": "Test WhatsApp message from integration test"
    }

    try:
        response = requests.post(f"{BASE_URL}/send-whatsapp", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_email():
    """Test Email endpoint"""
    print("\n=== Testing Email Endpoint ===")

    payload = {
        "to_email": "test@example.com",
        "subject": "Test Email from Integration Test",
        "body": "<h1>Test Message</h1><p>This is a test email from the messaging integration test.</p>"
    }

    try:
        response = requests.post(f"{BASE_URL}/send-email", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_sms():
    """Test SMS endpoint"""
    print("\n=== Testing SMS Endpoint ===")

    payload = {
        "to_number": "+1234567890",
        "message": "Test SMS message from integration test"
    }

    try:
        response = requests.post(f"{BASE_URL}/send-sms", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_appointment_notifications():
    """Test appointment notifications endpoint"""
    print("\n=== Testing Appointment Notifications Endpoint ===")

    payload = {
        "appointment_id": "test-123",
        "patient_name": "John Doe",
        "patient_email": "john.doe@example.com",
        "patient_phone": "+1234567890",
        "doctor_name": "Dr. Smith",
        "appointment_date": "2025-01-15",
        "appointment_time": "10:00 AM"
    }

    try:
        response = requests.post(f"{BASE_URL}/send-appointment-notifications", json=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json()
    except Exception as e:
        print(f"Error: {e}")
        return None

def main():
    """Run all tests"""
    print("Starting Messaging Integration Tests")
    print("=" * 50)

    # Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        print("Server is running")
    except:
        print("Server is not running. Please start the server first.")
        print("Run: python app.py")
        return

    # Run tests
    whatsapp_result = test_whatsapp()
    email_result = test_email()
    sms_result = test_sms()
    appointment_result = test_appointment_notifications()

    # Summary
    print("\n" + "=" * 50)
    print("Test Results Summary:")
    print("=" * 50)

    tests = [
        ("WhatsApp", whatsapp_result),
        ("Email", email_result),
        ("SMS", sms_result),
        ("Appointment Notifications", appointment_result)
    ]

    for test_name, result in tests:
        if result:
            status = result.get("status", "unknown")
            if status in ["success", "mock_success"]:
                print(f"PASS {test_name}: {status}")
            else:
                print(f"FAIL {test_name}: {status}")
        else:
            print(f"FAIL {test_name}: Failed")

    print("\nNote: 'mock_success' status indicates the system is working in demo mode")
    print("To enable real messaging, configure credentials in .env file")

if __name__ == "__main__":
    main()
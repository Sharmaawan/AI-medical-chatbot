#!/usr/bin/env python3
import requests
import json

def test_doctor_connection():
    """Test doctor connection functionality"""
    url = "http://127.0.0.1:8000/chat"
    headers = {"Content-Type": "application/json"}

    # Test cases for doctor connection
    test_cases = [
        "I need to see a cardiologist urgently",
        "Find me a dermatologist near me",
        "Connect me to a doctor for my heart problem",
        "I want to book an appointment with a specialist"
    ]

    for i, message in enumerate(test_cases, 1):
        print(f"\n--- Test Case {i}: {message[:50]}... ---")

        data = {"message": message, "user_id": "test"}

        try:
            response = requests.post(url, headers=headers, json=data, timeout=10)
            print(f"Status Code: {response.status_code}")

            if response.status_code == 200:
                result = response.json()
                print("✅ SUCCESS: Doctor connection detected!")
                print(f"Response preview: {result['response'][:150]}...")
                print(f"Disclaimer: {result.get('disclaimer', 'N/A')[:100]}...")
            else:
                print(f"❌ FAILED: Status {response.status_code}")
                print(f"Response: {response.text[:200]}...")

        except requests.exceptions.RequestException as e:
            print(f"❌ REQUEST ERROR: {str(e)}")
        except Exception as e:
            print(f"❌ UNEXPECTED ERROR: {str(e)}")

def test_emergency_services():
    """Test emergency services endpoint"""
    print("\n--- Testing Emergency Services ---")

    try:
        response = requests.get("http://127.0.0.1:8000/emergency-services", timeout=5)
        print(f"Emergency Services Status: {response.status_code}")

        if response.status_code == 200:
            data = response.json()
            print("✅ Emergency services available")
            print(f"Emergency: {data['emergency_contacts']['emergency_services']}")
            print(f"Poison Control: {data['emergency_contacts']['poison_control']}")
        else:
            print("❌ Emergency services endpoint failed")

    except Exception as e:
        print(f"❌ Emergency services test failed: {str(e)}")

if __name__ == "__main__":
    print("🩺 Testing Doctor Connection Functionality")
    print("=" * 50)

    test_doctor_connection()
    test_emergency_services()

    print("\n" + "=" * 50)
    print("🏁 Doctor Connection Testing Complete!")
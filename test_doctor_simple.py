#!/usr/bin/env python3
import requests
import json

def test_doctor_connection():
    """Test doctor connection functionality"""
    url = "http://127.0.0.1:8000/chat"
    headers = {"Content-Type": "application/json"}

    # Test doctor connection request
    data = {"message": "I need to see a cardiologist urgently", "user_id": "test"}

    try:
        print("Testing doctor connection...")
        response = requests.post(url, headers=headers, json=data, timeout=10)
        print(f"Status Code: {response.status_code}")

        if response.status_code == 200:
            result = response.json()
            print("SUCCESS: Doctor connection working!")
            print(f"Response preview: {result['response'][:200]}...")
            print(f"Disclaimer: {result.get('disclaimer', 'N/A')[:100]}...")
            return True
        else:
            print(f"FAILED: Status {response.status_code}")
            print(f"Response: {response.text[:200]}...")
            return False

    except Exception as e:
        print(f"ERROR: {str(e)}")
        return False

if __name__ == "__main__":
    print("Testing Doctor Connection Functionality")
    print("=" * 50)

    success = test_doctor_connection()

    print("\n" + "=" * 50)
    if success:
        print("Doctor Connection Testing: SUCCESS!")
    else:
        print("Doctor Connection Testing: FAILED!")
#!/usr/bin/env python3
"""
Test script for the signup functionality
"""
import requests
import json

def test_signup():
    """Test the signup endpoint"""
    url = "http://localhost:8001/auth/signup"

    # Test data
    test_data = {
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "phone": "+1234567890",
        "dateOfBirth": "1990-01-01",
        "password": "password123",
        "confirmPassword": "password123",
        "agreeToTerms": True
    }

    try:
        print("Testing signup endpoint...")
        response = requests.post(url, json=test_data)

        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")

        if response.status_code == 200:
            print("SUCCESS: Signup successful!")
            return True
        else:
            print("FAILED: Signup failed!")
            return False

    except requests.exceptions.ConnectionError:
        print("ERROR: Connection failed! Make sure the backend server is running on port 8001")
        return False
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return False

if __name__ == "__main__":
    test_signup()
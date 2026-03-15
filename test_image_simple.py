#!/usr/bin/env python3
import requests
import json
import base64

# Simple test for image processing
def test_image_simple():
    # Simple 1x1 pixel PNG in base64
    test_image_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

    url = "http://127.0.0.1:8000/chat"
    headers = {"Content-Type": "application/json"}

    data = {
        "message": "Please analyze this test medical image",
        "user_id": "test",
        "image_data": test_image_b64,
        "image_type": "image/png"
    }

    try:
        print("Testing image processing...")
        response = requests.post(url, headers=headers, json=data)

        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print("SUCCESS: Image processing is working!")
            print(f"Response preview: {result['response'][:100]}...")
            return True
        else:
            print(f"FAILED: Status code {response.status_code}")
            print(f"Response: {response.text}")
            return False

    except Exception as e:
        print(f"FAILED: Error - {str(e)}")
        return False

if __name__ == "__main__":
    success = test_image_simple()
    if success:
        print("\nCONCLUSION: Image processing functionality is working correctly!")
    else:
        print("\nCONCLUSION: There are still issues with image processing.")
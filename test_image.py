#!/usr/bin/env python3
import requests
import json
import base64

# Test image processing functionality
def test_image_processing():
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
        print("Testing image processing functionality...")
        response = requests.post(url, headers=headers, json=data)

        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print("✅ Image processing test successful!")
            print(f"Response: {result['response'][:200]}...")
        else:
            print(f"❌ Test failed with status code: {response.status_code}")
            print(f"Response: {response.text}")

    except Exception as e:
        print(f"❌ Test failed with error: {str(e)}")

if __name__ == "__main__":
    test_image_processing()
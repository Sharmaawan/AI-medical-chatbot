#!/usr/bin/env python3
"""
Test script for AI Doctor application
"""

import requests
import json
import time

def test_app():
    """Test the AI Doctor application"""
    base_url = "http://localhost:8000"
    
    print("Testing AI Doctor Application")
    print("=" * 40)
    
    # Test 1: Check if server is running
    try:
        response = requests.get(f"{base_url}/health_tips", timeout=5)
        if response.status_code == 200:
            print("✅ Server is running")
        else:
            print("❌ Server returned error status")
            return
    except requests.exceptions.RequestException as e:
        print(f"❌ Cannot connect to server: {e}")
        print("Make sure the server is running with: python app.py")
        return
    
    # Test 2: Test health tips endpoint
    try:
        response = requests.get(f"{base_url}/health_tips")
        data = response.json()
        if 'tips' in data and len(data['tips']) > 0:
            print("✅ Health tips endpoint working")
        else:
            print("❌ Health tips endpoint not working properly")
    except Exception as e:
        print(f"❌ Error testing health tips: {e}")
    
    # Test 3: Test chat endpoint
    test_messages = [
        "I have a fever and sore throat",
        "Experiencing headaches and fatigue",
        "Nausea and stomach pain"
    ]
    
    for i, message in enumerate(test_messages, 1):
        try:
            print(f"\nTesting chat with message {i}: '{message}'")
            
            response = requests.post(
                f"{base_url}/chat",
                json={"message": message, "user_id": "test_user"}
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Chat response received")
                print(f"   Diagnosis: {data.get('diagnosis', 'N/A')}")
                print(f"   Confidence: {data.get('confidence', 0):.2f}")
                print(f"   Advice count: {len(data.get('advice', []))}")
            else:
                print(f"❌ Chat endpoint error: {response.status_code}")
                
        except Exception as e:
            print(f"❌ Error testing chat: {e}")
    
    # Test 4: Test chat history
    try:
        response = requests.get(f"{base_url}/chat_history/test_user")
        data = response.json()
        print(f"\n✅ Chat history endpoint working")
        print(f"   History entries: {len(data.get('history', []))}")
    except Exception as e:
        print(f"❌ Error testing chat history: {e}")
    
    print("\n" + "=" * 40)
    print("Test completed!")
    print("\nTo use the application:")
    print("1. Open your web browser")
    print("2. Go to: http://localhost:8000")
    print("3. Start chatting with the AI Doctor!")

if __name__ == "__main__":
    test_app() 
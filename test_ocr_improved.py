#!/usr/bin/env python3
"""
Test script for improved OCR functionality
"""
import requests
import json
import base64
import os

def create_test_prescription_image():
    """Create a simple test image with prescription-like text"""
    from PIL import Image, ImageDraw, ImageFont

    # Create a white image
    img = Image.new('RGB', (800, 600), color='white')
    draw = ImageDraw.Draw(img)

    # Try to use a default font
    try:
        font = ImageFont.truetype("arial.ttf", 20)
    except:
        font = ImageFont.load_default()

    # Add prescription-like text
    prescription_text = """PRESCRIPTION

Patient: John Doe
Date: 2024-01-15

Rx:
Paracetamol 500mg tablets
Take 2 tablets every 6 hours as needed for pain
Quantity: 30 tablets

Ibuprofen 200mg tablets
Take 1 tablet 3 times daily with food
Quantity: 21 tablets

Doctor: Dr. Smith
License: MD12345"""

    # Draw the text
    y_position = 50
    for line in prescription_text.split('\n'):
        draw.text((50, y_position), line, fill='black', font=font)
        y_position += 30

    # Save as temporary file
    temp_path = "test_prescription.png"
    img.save(temp_path)
    return temp_path

def test_ocr_with_image(image_path):
    """Test OCR with the prescription image"""
    url = "http://127.0.0.1:8000/analyze_prescription"

    try:
        print("Testing improved OCR functionality...")
        with open(image_path, 'rb') as f:
            files = {'file': ('test_prescription.png', f, 'image/png')}
            response = requests.post(url, files=files)

        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            result = response.json()
            print("[SUCCESS] OCR test successful!")
            print(f"Extracted Text: {result['extracted_text'][:200]}...")
            print(f"Detected Medicines: {result['detected_medicines']}")
            print(f"Probable Conditions: {result['probable_conditions']}")
        else:
            print(f"[FAILED] Test failed with status code: {response.status_code}")
            print(f"Response: {response.text}")

    except Exception as e:
        print(f"[ERROR] Test failed with error: {str(e)}")

if __name__ == "__main__":
    # Create test image
    image_path = create_test_prescription_image()

    # Test OCR
    test_ocr_with_image(image_path)

    # Clean up
    if os.path.exists(image_path):
        os.remove(image_path)
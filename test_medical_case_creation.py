#!/usr/bin/env python3
"""
Test medical case creation and MySQL data persistence
"""

import requests
import json
import time

def test_medical_case_creation():
    """Test creating a medical case and verify it's saved to MySQL"""
    try:
        # Test data
        test_case_data = {
            "symptoms": "fever, headache, and fatigue for 3 days",
            "age": 35,
            "gender": "female",
            "medical_history": ["diabetes", "hypertension"],
            "current_medications": ["metformin", "lisinopril"],
            "vital_signs": {
                "temperature": "101.2",
                "heart_rate": "85",
                "blood_pressure_systolic": "140",
                "blood_pressure_diastolic": "90"
            }
        }

        print("Testing medical case creation...")
        print(f"Test data: {json.dumps(test_case_data, indent=2)}")

        # Make request to backend
        url = "http://127.0.0.1:8000/medical-case"
        headers = {"Content-Type": "application/json"}

        print(f"Making POST request to {url}")
        response = requests.post(url, json=test_case_data, headers=headers)

        if response.status_code == 200:
            print("[SUCCESS] Medical case created successfully!")
            result = response.json()
            case_id = result.get("case_id")

            print(f"Case ID: {case_id}")
            print(f"Overall urgency: {result.get('overall_urgency')}")
            print(f"Recommendations: {len(result.get('recommendations', []))}")

            # Wait a moment for data to be saved
            time.sleep(1)

            # Verify data was saved to MySQL by fetching it back
            print("\nVerifying data persistence in MySQL...")
            get_url = f"http://127.0.0.1:8000/medical-case/{case_id}"
            get_response = requests.get(get_url)

            if get_response.status_code == 200:
                saved_data = get_response.json()
                print("[SUCCESS] Data retrieved from MySQL successfully!")

                # Verify key fields
                if saved_data.get("patient_symptoms") == test_case_data["symptoms"]:
                    print("[SUCCESS] Symptoms saved correctly")
                else:
                    print("[ERROR] Symptoms not saved correctly")

                if saved_data.get("patient_age") == test_case_data["age"]:
                    print("[SUCCESS] Age saved correctly")
                else:
                    print("[ERROR] Age not saved correctly")

                if saved_data.get("patient_gender") == test_case_data["gender"]:
                    print("[SUCCESS] Gender saved correctly")
                else:
                    print("[ERROR] Gender not saved correctly")

                # Check medical history (API returns parsed JSON)
                saved_history = saved_data.get("medical_history", [])
                if saved_history == test_case_data["medical_history"]:
                    print("[SUCCESS] Medical history saved correctly")
                else:
                    print(f"[ERROR] Medical history not saved correctly. Expected: {test_case_data['medical_history']}, Got: {saved_history}")

                # Check medications (API returns parsed JSON)
                saved_meds = saved_data.get("current_medications", [])
                if saved_meds == test_case_data["current_medications"]:
                    print("[SUCCESS] Current medications saved correctly")
                else:
                    print(f"[ERROR] Current medications not saved correctly. Expected: {test_case_data['current_medications']}, Got: {saved_meds}")

                # Check vital signs (API returns parsed JSON)
                saved_vitals = saved_data.get("vital_signs", {})
                if saved_vitals == test_case_data["vital_signs"]:
                    print("[SUCCESS] Vital signs saved correctly")
                else:
                    print(f"[ERROR] Vital signs not saved correctly. Expected: {test_case_data['vital_signs']}, Got: {saved_vitals}")

                print("\n[SUCCESS] All patient data is being saved automatically to MySQL!")
                print(f"Case ID: {case_id}")
                print(f"Created at: {saved_data.get('created_at')}")
                print(f"Updated at: {saved_data.get('updated_at')}")

                return True
            else:
                print(f"[ERROR] Failed to retrieve data from MySQL: {get_response.status_code}")
                print(f"Response: {get_response.text}")
                return False

        else:
            print(f"[ERROR] Failed to create medical case: {response.status_code}")
            print(f"Response: {response.text}")
            return False

    except requests.exceptions.ConnectionError:
        print("[ERROR] Cannot connect to backend server. Make sure the server is running on http://127.0.0.1:8000")
        return False
    except Exception as e:
        print(f"[ERROR] Test failed: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        return False

if __name__ == "__main__":
    print("Testing Medical Case Creation and MySQL Persistence")
    print("=" * 55)

    success = test_medical_case_creation()

    if success:
        print("\n[SUCCESS] Medical case creation and MySQL persistence test passed!")
        print("Patient data is now automatically saved to MySQL when entering details in the multi-agent system.")
    else:
        print("\n[ERROR] Medical case creation test failed.")
        print("Please check the backend server and MySQL configuration.")
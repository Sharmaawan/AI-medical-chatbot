import sys
import traceback

def import_test(module_name):
    print(f"Attempting to import '{module_name}'...")
    try:
        __import__(module_name)
        print(f"[SUCCESS] Successfully imported '{module_name}'")
        return True
    except Exception as e:
        print(f"[ERROR] An error occurred during import of '{module_name}': {e}")
        traceback.print_exc()
        return False

print("--- Starting Sequential Import Test ---")

libraries_to_test = [
    "fastapi",
    "pydantic",
    "pandas",
    "numpy",
    "sklearn",
    "joblib",
    "requests",
    # "medical_agents", # Already commented out in app.py
    # "pytesseract",    # Already commented out in app.py
]

all_successful = True
for lib in libraries_to_test:
    if not import_test(lib):
        all_successful = False
        break

if all_successful:
    print("\n--- All basic imports successful. Now trying to import the full app ---")
    if not import_test("app"):
        all_successful = False

print("\n--- Debug script finished. ---")
if not all_successful:
    print("One or more imports failed.")
else:
    print("All imports were successful. The issue might be elsewhere.")

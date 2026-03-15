#!/usr/bin/env python3
"""
AI Doctor - Quick Start Script

This script helps you quickly set up and start the AI Doctor application.
"""

import os
import sys
import subprocess
import time
import webbrowser
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        print(f"Current version: {sys.version}")
        return False
    print(f"✅ Python version: {sys.version.split()[0]}")
    return True

def install_dependencies():
    """Install required dependencies"""
    print("Installing dependencies...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing dependencies: {e}")
        return False

def check_files():
    """Check if all required files exist"""
    required_files = [
        "app.py",
        "requirements.txt",
        "frontend/index.html",
        "frontend/style.css",
        "frontend/style.js"
    ]
    
    missing_files = []
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print("❌ Missing required files:")
        for file in missing_files:
            print(f"   - {file}")
        return False
    
    print("✅ All required files found")
    return True

def start_server():
    """Start the FastAPI server"""
    print("Starting AI Doctor server...")
    try:
        # Start the server in the background
        process = subprocess.Popen([sys.executable, "app.py"])
        
        # Wait a moment for the server to start
        time.sleep(3)
        
        # Check if server is running
        import requests
        try:
            response = requests.get("http://localhost:8000/health_tips", timeout=5)
            if response.status_code == 200:
                print("✅ Server started successfully")
                return process
            else:
                print("❌ Server not responding properly")
                return None
        except requests.exceptions.RequestException:
            print("❌ Server not responding")
            return None
            
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return None

def open_browser():
    """Open the application in the default browser"""
    print("Opening AI Doctor in your browser...")
    try:
        webbrowser.open("http://localhost:8000")
        print("✅ Browser opened")
    except Exception as e:
        print(f"❌ Error opening browser: {e}")
        print("Please manually open: http://localhost:8000")

def main():
    print("AI Doctor - Quick Start")
    print("=" * 40)
    
    # Check Python version
    if not check_python_version():
        return
    
    # Check files
    if not check_files():
        return
    
    # Install dependencies
    if not install_dependencies():
        return
    
    # Start server
    process = start_server()
    if not process:
        return
    
    # Open browser
    open_browser()
    
    print("\n" + "=" * 40)
    print("🎉 AI Doctor is now running!")
    print("\nFeatures:")
    print("• Chat with AI Doctor about your symptoms")
    print("• Get preliminary diagnoses and health advice")
    print("• View chat history and health tips")
    print("• Modern, responsive interface")
    
    print("\nTo stop the server:")
    print("• Press Ctrl+C in this terminal")
    print("• Or close this terminal window")
    
    try:
        # Keep the script running
        process.wait()
    except KeyboardInterrupt:
        print("\n🛑 Stopping AI Doctor server...")
        process.terminate()
        print("✅ Server stopped")

if __name__ == "__main__":
    main() 
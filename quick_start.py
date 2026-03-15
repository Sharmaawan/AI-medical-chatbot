#!/usr/bin/env python3
"""
Optimized Quick Start Script for AI Medical Chatbot
Runs both backend and frontend servers efficiently
"""

import os
import sys
import subprocess
import time
import threading
import webbrowser
from pathlib import Path

def run_backend():
    """Run the FastAPI backend server"""
    print("🚀 Starting Backend Server (FastAPI)...")
    try:
        # Use uvicorn directly for better performance
        cmd = [sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8000", "--reload"]
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # Wait for server to start
        time.sleep(3)
        print("✅ Backend server started on http://127.0.0.1:8000")
        return process
    except Exception as e:
        print(f"❌ Backend server failed: {e}")
        return None

def run_frontend():
    """Run the React frontend server"""
    print("🚀 Starting Frontend Server (React)...")
    try:
        # Start React development server
        cmd = ["npm", "start"]
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # Wait for server to start
        time.sleep(5)
        print("✅ Frontend server started on http://localhost:3000")
        return process
    except Exception as e:
        print(f"❌ Frontend server failed: {e}")
        return None

def install_dependencies():
    """Install dependencies if needed"""
    print("📦 Checking dependencies...")
    
    # Check if node_modules exists
    if not os.path.exists("node_modules"):
        print("Installing Node.js dependencies...")
        subprocess.run(["npm", "install"], check=True)
    
    # Check Python dependencies
    try:
        import fastapi, uvicorn
        print("✅ Python dependencies available")
    except ImportError:
        print("Installing Python dependencies...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], check=True)

def open_app():
    """Open the application in browser"""
    time.sleep(8)  # Wait for both servers to be ready
    print("🌐 Opening application in browser...")
    webbrowser.open("http://localhost:3000")

def main():
    """Main function to start the application"""
    print("=" * 50)
    print("🏥 AI Medical Chatbot - Quick Start")
    print("=" * 50)
    
    try:
        # Install dependencies
        install_dependencies()
        
        # Start backend server in thread
        backend_thread = threading.Thread(target=run_backend)
        backend_thread.daemon = True
        backend_thread.start()
        
        # Wait a moment then start frontend
        time.sleep(4)
        
        # Start frontend server in thread
        frontend_thread = threading.Thread(target=run_frontend)
        frontend_thread.daemon = True
        frontend_thread.start()
        
        # Open browser
        browser_thread = threading.Thread(target=open_app)
        browser_thread.daemon = True
        browser_thread.start()
        
        print("\n" + "=" * 50)
        print("🎉 AI Medical Chatbot is starting!")
        print("📱 Frontend: http://localhost:3000")
        print("🔧 Backend API: http://127.0.0.1:8000")
        print("=" * 50)
        print("\n⏳ Please wait while servers initialize...")
        print("🌐 Browser will open automatically")
        print("\n💡 To stop: Press Ctrl+C")
        
        # Keep main thread alive
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n🛑 Shutting down servers...")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

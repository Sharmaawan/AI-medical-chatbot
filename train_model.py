#!/usr/bin/env python3
"""
AI Doctor - Model Training Script

This script handles the training and evaluation of the medical diagnosis model.
It can be run independently to retrain the model with new data or different parameters.
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
import joblib
import os
import argparse
from datetime import datetime

def create_sample_data():
    """Create comprehensive sample training data"""
    sample_data = {
        'symptoms': [
            # Respiratory conditions
            "fever headache body aches fatigue cough",
            "cough sore throat runny nose congestion",
            "sore throat difficulty swallowing fever",
            "cough chest pain shortness of breath",
            "runny nose sneezing itchy eyes",
            
            # Headache and neurological
            "severe headache nausea sensitivity to light",
            "headache dizziness blurred vision",
            "migraine aura visual disturbances",
            "tension headache stress anxiety",
            "cluster headache severe pain around eye",
            
            # Gastrointestinal
            "nausea vomiting diarrhea stomach pain",
            "abdominal pain bloating gas",
            "constipation difficulty passing stool",
            "heartburn acid reflux chest pain",
            "food poisoning nausea vomiting diarrhea",
            
            # Cardiovascular
            "chest pain shortness of breath",
            "high blood pressure headache dizziness",
            "irregular heartbeat palpitations",
            "chest tightness anxiety",
            "leg pain swelling varicose veins",
            
            # Endocrine and metabolic
            "frequent urination excessive thirst fatigue",
            "weight loss increased appetite",
            "fatigue cold intolerance weight gain",
            "excessive sweating heat intolerance",
            "irregular periods hormonal changes",
            
            # Mental health
            "persistent sadness loss of interest fatigue",
            "excessive worry restlessness difficulty sleeping",
            "panic attacks chest pain shortness of breath",
            "mood swings irritability",
            "difficulty concentrating memory problems",
            
            # Musculoskeletal
            "joint pain stiffness swelling",
            "back pain muscle spasms",
            "muscle weakness fatigue",
            "joint stiffness morning stiffness",
            "bone pain fractures",
            
            # Skin conditions
            "skin rash itching redness",
            "acne pimples oily skin",
            "eczema dry skin itching",
            "hives allergic reaction",
            "skin infection redness swelling",
            
            # Eye and ear
            "vision problems eye pain",
            "ear pain hearing loss",
            "eye redness itching discharge",
            "tinnitus ringing in ears",
            "eye strain headache",
            
            # Dental and oral
            "tooth pain sensitivity to hot cold",
            "gum bleeding swelling",
            "mouth sores difficulty eating",
            "bad breath dry mouth",
            "jaw pain clicking sounds",
            
            # General symptoms
            "dizziness lightheadedness",
            "insomnia difficulty falling asleep",
            "fatigue tiredness weakness",
            "fever chills body aches",
            "swollen lymph nodes fever"
        ],
        'disease': [
            # Respiratory
            "flu",
            "common_cold",
            "strep_throat",
            "pneumonia",
            "allergic_rhinitis",
            
            # Headache and neurological
            "migraine",
            "tension_headache",
            "cluster_headache",
            "stress_headache",
            "ocular_migraine",
            
            # Gastrointestinal
            "gastroenteritis",
            "irritable_bowel_syndrome",
            "constipation",
            "acid_reflux",
            "food_poisoning",
            
            # Cardiovascular
            "angina",
            "hypertension",
            "arrhythmia",
            "anxiety_attack",
            "venous_insufficiency",
            
            # Endocrine and metabolic
            "diabetes",
            "hyperthyroidism",
            "hypothyroidism",
            "hyperhidrosis",
            "polycystic_ovary_syndrome",
            
            # Mental health
            "depression",
            "anxiety_disorder",
            "panic_disorder",
            "bipolar_disorder",
            "attention_deficit_disorder",
            
            # Musculoskeletal
            "arthritis",
            "back_pain",
            "fibromyalgia",
            "rheumatoid_arthritis",
            "osteoporosis",
            
            # Skin conditions
            "contact_dermatitis",
            "acne",
            "eczema",
            "urticaria",
            "cellulitis",
            
            # Eye and ear
            "conjunctivitis",
            "otitis_media",
            "allergic_conjunctivitis",
            "tinnitus",
            "eye_strain",
            
            # Dental and oral
            "dental_caries",
            "gingivitis",
            "oral_ulcers",
            "halitosis",
            "temporomandibular_joint_disorder",
            
            # General symptoms
            "vertigo",
            "insomnia",
            "chronic_fatigue_syndrome",
            "viral_infection",
            "lymphadenitis"
        ]
    }
    
    return pd.DataFrame(sample_data)

def load_data(data_path="train_data_chatbot.csv"):
    """Load training data from CSV file"""
    if os.path.exists(data_path):
        print(f"Loading existing data from {data_path}")
        df = pd.read_csv(data_path)
    else:
        print("Creating sample training data...")
        df = create_sample_data()
        df.to_csv(data_path, index=False)
        print(f"Sample data saved to {data_path}")
    
    return df

def preprocess_data(df):
    """Preprocess the training data"""
    # Clean and prepare features
    X = df['symptoms'].fillna('').str.lower()
    y = df['disease'].fillna('unknown')
    
    # Remove duplicates
    df_clean = pd.DataFrame({'symptoms': X, 'disease': y}).drop_duplicates()
    
    return df_clean['symptoms'], df_clean['disease']

def train_model(X, y, test_size=0.2, random_state=42):
    """Train the machine learning model"""
    print("Training model...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )
    
    # Create pipeline
    vectorizer = TfidfVectorizer(
        max_features=1000,
        stop_words='english',
        ngram_range=(1, 2),
        min_df=2
    )
    
    classifier = MultinomialNB(alpha=1.0)
    
    model = Pipeline([
        ('vectorizer', vectorizer),
        ('classifier', classifier)
    ])
    
    # Train model
    model.fit(X_train, y_train)
    
    # Evaluate model
    train_score = model.score(X_train, y_train)
    test_score = model.score(X_test, y_test)
    
    print(f"Training accuracy: {train_score:.3f}")
    print(f"Testing accuracy: {test_score:.3f}")
    
    # Cross-validation
    cv_scores = cross_val_score(model, X, y, cv=5)
    print(f"Cross-validation accuracy: {cv_scores.mean():.3f} (+/- {cv_scores.std() * 2:.3f})")
    
    # Detailed evaluation
    y_pred = model.predict(X_test)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    return model, X_test, y_test, y_pred

def save_model(model, model_path="model.pkl", vectorizer_path="vectorizer.pkl"):
    """Save the trained model and vectorizer"""
    print(f"Saving model to {model_path}")
    joblib.dump(model, model_path)
    
    # Also save vectorizer separately for potential reuse
    if hasattr(model, 'named_steps'):
        vectorizer = model.named_steps['vectorizer']
        joblib.dump(vectorizer, vectorizer_path)
        print(f"Vectorizer saved to {vectorizer_path}")
    
    print("Model saved successfully!")

def test_model(model, test_queries):
    """Test the model with sample queries"""
    print("\nTesting model with sample queries:")
    print("-" * 50)
    
    for query in test_queries:
        prediction = model.predict([query])[0]
        proba = model.predict_proba([query])[0]
        confidence = max(proba)
        
        print(f"Query: '{query}'")
        print(f"Prediction: {prediction}")
        print(f"Confidence: {confidence:.3f}")
        print("-" * 30)

def main():
    parser = argparse.ArgumentParser(description='Train the AI Doctor model')
    parser.add_argument('--data', default='train_data_chatbot.csv', 
                       help='Path to training data CSV file')
    parser.add_argument('--model', default='model.pkl',
                       help='Path to save the trained model')
    parser.add_argument('--vectorizer', default='vectorizer.pkl',
                       help='Path to save the vectorizer')
    parser.add_argument('--test', action='store_true',
                       help='Run test queries after training')
    
    args = parser.parse_args()
    
    print("AI Doctor - Model Training")
    print("=" * 40)
    print(f"Started at: {datetime.now()}")
    
    # Load and preprocess data
    df = load_data(args.data)
    X, y = preprocess_data(df)
    
    print(f"Dataset size: {len(X)} samples")
    print(f"Number of unique diseases: {y.nunique()}")
    
    # Train model
    model, X_test, y_test, y_pred = train_model(X, y)
    
    # Save model
    save_model(model, args.model, args.vectorizer)
    
    # Test with sample queries
    if args.test:
        test_queries = [
            "I have a fever and sore throat",
            "Experiencing headaches and fatigue",
            "Nausea and stomach pain",
            "Back pain and muscle stiffness",
            "Feeling anxious and having trouble sleeping"
        ]
        test_model(model, test_queries)
    
    print(f"\nTraining completed at: {datetime.now()}")
    print("Model is ready for use!")

if __name__ == "__main__":
    main() 
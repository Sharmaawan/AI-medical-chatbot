"""
Multi-Agent Medical Team System
Specialized AI agents that work together for comprehensive medical analysis
"""

import os
import json
from typing import List, Dict, Any, Optional
from datetime import datetime
from dataclasses import dataclass
from enum import Enum

# Agent Specializations
class AgentType(Enum):
    PRIMARY_CARE = "primary_care"
    CARDIOLOGY = "cardiology"
    NEUROLOGY = "neurology"
    PEDIATRICS = "pediatrics"
    EMERGENCY = "emergency"
    PHARMACY = "pharmacy"
    LAB_ANALYSIS = "lab_analysis"
    IMAGING = "imaging"
    RESEARCH = "research"
    COORDINATOR = "coordinator"

@dataclass
class AgentResponse:
    agent_type: AgentType
    confidence: float
    analysis: str
    recommendations: List[str]
    urgency: str  # low, medium, high, critical
    next_steps: List[str]
    timestamp: str

@dataclass
class MedicalCase:
    case_id: str
    patient_symptoms: str
    patient_age: Optional[int]
    patient_gender: Optional[str]
    medical_history: List[str]
    current_medications: List[str]
    vital_signs: Dict[str, Any]
    agent_responses: List[AgentResponse]
    final_diagnosis: Optional[str]
    treatment_plan: Optional[str]
    created_at: str
    updated_at: str

class MedicalAgent:
    """Base class for all medical agents"""
    
    def __init__(self, agent_type: AgentType, expertise: List[str]):
        self.agent_type = agent_type
        self.expertise = expertise
        self.confidence_threshold = 0.7
        
    def analyze(self, case: MedicalCase) -> AgentResponse:
        """Analyze the medical case and provide response"""
        raise NotImplementedError
        
    def get_urgency_level(self, symptoms: List[str], vital_signs: Dict[str, Any]) -> str:
        """Determine urgency level based on symptoms and vital signs"""
        critical_symptoms = [
            "chest pain", "difficulty breathing", "severe bleeding", 
            "unconsciousness", "seizure", "stroke symptoms"
        ]
        
        if any(symptom in " ".join(symptoms).lower() for symptom in critical_symptoms):
            return "critical"
        elif vital_signs.get("heart_rate", 0) > 120 or vital_signs.get("blood_pressure_systolic", 0) > 180:
            return "high"
        else:
            return "medium"

class PrimaryCareAgent(MedicalAgent):
    """Primary care physician agent - handles initial assessment and coordination"""
    
    def __init__(self):
        super().__init__(AgentType.PRIMARY_CARE, [
            "general medicine", "symptom assessment", "coordination", "preventive care"
        ])
    
    def analyze(self, case: MedicalCase) -> AgentResponse:
        # Initial symptom analysis and triage
        symptoms = self._extract_symptoms(case.patient_symptoms)
        urgency = self.get_urgency_level(symptoms, case.vital_signs)
        
        # Determine which specialists to consult
        specialists_needed = self._identify_specialists(symptoms)
        
        analysis = f"Primary assessment: {len(symptoms)} symptoms identified. "
        analysis += f"Urgency level: {urgency}. "
        analysis += f"Specialists needed: {', '.join(specialists_needed)}"
        
        recommendations = [
            "Complete vital signs assessment",
            "Gather detailed medical history",
            "Order appropriate diagnostic tests"
        ]
        
        # Add specialist-specific recommendations
        if "cardiology" in specialists_needed:
            recommendations.append("Consult cardiology specialist")
        if "neurology" in specialists_needed:
            recommendations.append("Consult neurology specialist")
        if "gastroenterology" in specialists_needed:
            recommendations.append("Consult gastroenterology specialist")
        if "pulmonology" in specialists_needed:
            recommendations.append("Consult pulmonology specialist")
        if "rheumatology" in specialists_needed:
            recommendations.append("Consult rheumatology specialist")
        if "orthopedics" in specialists_needed:
            recommendations.append("Consult orthopedics specialist")
        if "dermatology" in specialists_needed:
            recommendations.append("Consult dermatology specialist")
        
        next_steps = [
            "Schedule specialist consultations",
            "Order laboratory tests",
            "Monitor vital signs",
            "Document patient history"
        ]
        
        return AgentResponse(
            agent_type=self.agent_type,
            confidence=0.85,
            analysis=analysis,
            recommendations=recommendations,
            urgency=urgency,
            next_steps=next_steps,
            timestamp=datetime.now().isoformat()
        )
    
    def _extract_symptoms(self, symptoms_text: str) -> List[str]:
        """Extract key symptoms from text"""
        # This would use NLP in a real implementation
        common_symptoms = [
            "fever", "headache", "cough", "fatigue", "nausea", "pain",
            "dizziness", "shortness of breath", "chest pain", "abdominal pain"
        ]
        
        found_symptoms = []
        for symptom in common_symptoms:
            if symptom in symptoms_text.lower():
                found_symptoms.append(symptom)
        
        return found_symptoms
    
    def _identify_specialists(self, symptoms: List[str]) -> List[str]:
        """Identify which specialists should be consulted"""
        specialist_mapping = {
            "chest pain": ["cardiology"],
            "headache": ["neurology"],
            "abdominal pain": ["gastroenterology"],
            "shortness of breath": ["pulmonology", "cardiology"],
            "joint pain": ["rheumatology", "orthopedics"],
            "skin issues": ["dermatology"]
        }
        
        specialists = set()
        for symptom in symptoms:
            if symptom in specialist_mapping:
                specialists.update(specialist_mapping[symptom])
        
        return list(specialists)

class CardiologyAgent(MedicalAgent):
    """Cardiology specialist agent"""
    
    def __init__(self):
        super().__init__(AgentType.CARDIOLOGY, [
            "heart disease", "cardiovascular conditions", "ECG interpretation", "cardiac imaging"
        ])
    
    def analyze(self, case: MedicalCase) -> AgentResponse:
        cardiac_symptoms = [
            "chest pain", "shortness of breath", "palpitations", 
            "dizziness", "fatigue", "swelling in legs"
        ]
        
        has_cardiac_symptoms = any(
            symptom in case.patient_symptoms.lower() 
            for symptom in cardiac_symptoms
        )
        
        if not has_cardiac_symptoms:
            return AgentResponse(
                agent_type=self.agent_type,
                confidence=0.0,
                analysis="No cardiac symptoms identified",
                recommendations=[],
                urgency="low",
                next_steps=[],
                timestamp=datetime.now().isoformat()
            )
        
        # Analyze cardiac risk factors
        risk_factors = self._assess_cardiac_risk(case)
        urgency = self._determine_cardiac_urgency(case)
        
        analysis = f"Cardiac assessment: {len(risk_factors)} risk factors identified. "
        analysis += f"Urgency: {urgency}"
        
        recommendations = [
            "ECG/EKG evaluation",
            "Cardiac enzyme tests (troponin)",
            "Chest X-ray",
            "Echocardiogram if indicated"
        ]
        
        next_steps = [
            "Immediate ECG if chest pain present",
            "Cardiac monitoring",
            "Consult interventional cardiology if STEMI suspected"
        ]
        
        return AgentResponse(
            agent_type=self.agent_type,
            confidence=0.9 if urgency == "critical" else 0.75,
            analysis=analysis,
            recommendations=recommendations,
            urgency=urgency,
            next_steps=next_steps,
            timestamp=datetime.now().isoformat()
        )
    
    def _assess_cardiac_risk(self, case: MedicalCase) -> List[str]:
        """Assess cardiac risk factors"""
        risk_factors = []
        
        # Age risk
        if case.patient_age and case.patient_age > 65:
            risk_factors.append("advanced age")
        
        # Medical history risk
        for condition in case.medical_history:
            if any(risk in condition.lower() for risk in ["diabetes", "hypertension", "high cholesterol"]):
                risk_factors.append(condition)
        
        return risk_factors
    
    def _determine_cardiac_urgency(self, case: MedicalCase) -> str:
        """Determine cardiac urgency level"""
        if "chest pain" in case.patient_symptoms.lower():
            return "critical"
        elif "shortness of breath" in case.patient_symptoms.lower():
            return "high"
        else:
            return "medium"

class NeurologyAgent(MedicalAgent):
    """Neurology specialist agent"""
    
    def __init__(self):
        super().__init__(AgentType.NEUROLOGY, [
            "neurological disorders", "headache", "seizures", "stroke", "movement disorders"
        ])
    
    def analyze(self, case: MedicalCase) -> AgentResponse:
        neuro_symptoms = [
            "headache", "seizure", "numbness", "weakness", "vision changes",
            "speech problems", "balance issues", "tremor"
        ]
        
        has_neuro_symptoms = any(
            symptom in case.patient_symptoms.lower() 
            for symptom in neuro_symptoms
        )
        
        if not has_neuro_symptoms:
            return AgentResponse(
                agent_type=self.agent_type,
                confidence=0.0,
                analysis="No neurological symptoms identified",
                recommendations=[],
                urgency="low",
                next_steps=[],
                timestamp=datetime.now().isoformat()
            )
        
        urgency = self._determine_neuro_urgency(case)
        
        analysis = "Neurological assessment: "
        if "seizure" in case.patient_symptoms.lower():
            analysis += "Seizure activity detected. "
        if "stroke" in case.patient_symptoms.lower():
            analysis += "Stroke symptoms identified. "
        analysis += f"Urgency: {urgency}"
        
        recommendations = [
            "Neurological examination",
            "CT scan of head if stroke suspected",
            "EEG if seizure history",
            "MRI brain if indicated"
        ]
        
        next_steps = [
            "Immediate neurological assessment",
            "Stroke protocol if indicated",
            "Seizure precautions if needed"
        ]
        
        return AgentResponse(
            agent_type=self.agent_type,
            confidence=0.9 if urgency == "critical" else 0.8,
            analysis=analysis,
            recommendations=recommendations,
            urgency=urgency,
            next_steps=next_steps,
            timestamp=datetime.now().isoformat()
        )
    
    def _determine_neuro_urgency(self, case: MedicalCase) -> str:
        """Determine neurological urgency level"""
        if any(symptom in case.patient_symptoms.lower() for symptom in ["seizure", "stroke"]):
            return "critical"
        elif "headache" in case.patient_symptoms.lower():
            return "medium"
        else:
            return "low"

class PharmacyAgent(MedicalAgent):
    """Pharmacy specialist agent - handles medication analysis"""

    def __init__(self):
        super().__init__(AgentType.PHARMACY, [
            "medication safety", "drug interactions", "dosage optimization", "side effects"
        ])

    def analyze(self, case: MedicalCase) -> AgentResponse:
        if not case.current_medications:
            return AgentResponse(
                agent_type=self.agent_type,
                confidence=0.0,
                analysis="No current medications to analyze",
                recommendations=[],
                urgency="low",
                next_steps=[],
                timestamp=datetime.now().isoformat()
            )

        # Analyze medication interactions and safety
        interactions = self._check_drug_interactions(case.current_medications)
        side_effects = self._assess_side_effects(case.current_medications, case.patient_symptoms)

        analysis = f"Medication analysis: {len(case.current_medications)} medications reviewed. "
        if interactions:
            analysis += f"Potential interactions: {len(interactions)}. "
        if side_effects:
            analysis += f"Possible side effects: {len(side_effects)}. "

        recommendations = [
            "Review medication list for accuracy",
            "Assess for drug-drug interactions",
            "Monitor for medication side effects",
            "Consider medication reconciliation"
        ]

        next_steps = [
            "Update medication list",
            "Educate patient on side effects",
            "Schedule medication review"
        ]

        return AgentResponse(
            agent_type=self.agent_type,
            confidence=0.8,
            analysis=analysis,
            recommendations=recommendations,
            urgency="medium" if interactions or side_effects else "low",
            next_steps=next_steps,
            timestamp=datetime.now().isoformat()
        )

    def _check_drug_interactions(self, medications: List[str]) -> List[str]:
        """Check for potential drug interactions"""
        # This would use a drug database in a real implementation
        known_interactions = {
            "warfarin": ["aspirin", "ibuprofen"],
            "digoxin": ["diuretics"],
            "lithium": ["diuretics", "NSAIDs"]
        }

        interactions = []
        for med in medications:
            if med.lower() in known_interactions:
                for other_med in medications:
                    if other_med.lower() in known_interactions[med.lower()]:
                        interactions.append(f"{med} + {other_med}")

        return interactions

    def _assess_side_effects(self, medications: List[str], symptoms: str) -> List[str]:
        """Assess if symptoms could be medication side effects"""
        # This would use a comprehensive side effect database
        common_side_effects = {
            "metformin": ["nausea", "diarrhea"],
            "lisinopril": ["cough", "dizziness"],
            "atorvastatin": ["muscle pain", "liver problems"]
        }

        side_effects = []
        for med in medications:
            if med.lower() in common_side_effects:
                for effect in common_side_effects[med.lower()]:
                    if effect in symptoms.lower():
                        side_effects.append(f"{med}: {effect}")

        return side_effects

class RiskAssessmentAgent(MedicalAgent):
    """Risk Assessment specialist agent - handles symptom-based risk scoring"""

    def __init__(self):
        super().__init__(AgentType.RESEARCH, [  # Using RESEARCH as the agent type for risk assessment
            "risk assessment", "symptom analysis", "predictive modeling", "health risk evaluation"
        ])

    def analyze(self, case: MedicalCase) -> AgentResponse:
        """Analyze symptoms and provide risk assessment"""
        # Extract symptoms from the case
        symptoms = self._extract_symptoms(case.patient_symptoms)

        # Calculate risk score based on symptoms and patient factors
        risk_score = self._calculate_risk_score(symptoms, case.patient_age, case.patient_gender, case.medical_history)

        # Determine risk level
        risk_level = self._determine_risk_level(risk_score)

        # Generate analysis
        analysis = f"Risk assessment: {len(symptoms)} symptoms identified. "
        analysis += f"Risk score: {risk_score:.1f}/100. "
        analysis += f"Risk level: {risk_level}. "
        analysis += f"Patient age: {case.patient_age or 'unknown'}. "

        # Identify key risk factors
        risk_factors = self._identify_risk_factors(symptoms, case.medical_history, case.patient_age)

        if risk_factors:
            analysis += f"Key risk factors: {', '.join(risk_factors[:3])}."

        # Generate recommendations based on risk level
        recommendations = self._generate_risk_recommendations(risk_level, symptoms)

        # Determine urgency
        urgency = self._determine_urgency(risk_level, symptoms)

        # Next steps
        next_steps = self._generate_next_steps(risk_level, urgency)

        return AgentResponse(
            agent_type=self.agent_type,
            confidence=min(0.95, 0.7 + (len(symptoms) * 0.05)),  # Higher confidence with more symptoms
            analysis=analysis,
            recommendations=recommendations,
            urgency=urgency,
            next_steps=next_steps,
            timestamp=datetime.now().isoformat()
        )

    def _extract_symptoms(self, symptoms_text: str) -> List[str]:
        """Extract symptoms from text"""
        common_symptoms = {
            "chest pain": 10, "shortness of breath": 8, "severe headache": 7,
            "fever": 5, "dizziness": 4, "nausea": 3, "fatigue": 3,
            "abdominal pain": 6, "cough": 3, "joint pain": 4,
            "skin rash": 2, "sore throat": 2, "back pain": 3
        }

        found_symptoms = []
        for symptom, weight in common_symptoms.items():
            if symptom in symptoms_text.lower():
                found_symptoms.append(symptom)

        return found_symptoms

    def _calculate_risk_score(self, symptoms: List[str], age: Optional[int],
                            gender: Optional[str], medical_history: List[str]) -> float:
        """Calculate overall risk score"""
        base_score = 0

        # Symptom-based scoring
        symptom_weights = {
            "chest pain": 15, "shortness of breath": 12, "severe headache": 10,
            "fever": 8, "abdominal pain": 9, "dizziness": 6,
            "nausea": 4, "fatigue": 3, "cough": 3, "joint pain": 4,
            "skin rash": 2, "sore throat": 2, "back pain": 3
        }

        for symptom in symptoms:
            if symptom in symptom_weights:
                base_score += symptom_weights[symptom]

        # Age factor
        if age:
            if age > 65:
                base_score += 10
            elif age > 50:
                base_score += 5
            elif age < 18:
                base_score += 3  # Children may need different evaluation

        # Gender factor (some conditions are gender-specific)
        if gender and gender.lower() == "male":
            # Males have higher risk for some cardiovascular conditions
            if any(s in symptoms for s in ["chest pain", "shortness of breath"]):
                base_score += 3

        # Medical history factor
        history_risks = ["diabetes", "hypertension", "heart disease", "cancer", "asthma"]
        for condition in medical_history:
            if any(risk.lower() in condition.lower() for risk in history_risks):
                base_score += 8

        # Cap at 100
        return min(100, base_score)

    def _determine_risk_level(self, risk_score: float) -> str:
        """Determine risk level based on score"""
        if risk_score >= 25:
            return "critical"
        elif risk_score >= 18:
            return "high"
        elif risk_score >= 12:
            return "medium"
        elif risk_score >= 6:
            return "low"
        else:
            return "minimal"

    def _identify_risk_factors(self, symptoms: List[str], medical_history: List[str], age: Optional[int]) -> List[str]:
        """Identify key risk factors"""
        risk_factors = []

        # Age-related risks
        if age and age > 65:
            risk_factors.append("Advanced age")
        elif age and age < 12:
            risk_factors.append("Pediatric patient")

        # Symptom-based risks
        high_risk_symptoms = ["chest pain", "shortness of breath", "severe headache", "abdominal pain"]
        for symptom in symptoms:
            if symptom in high_risk_symptoms:
                risk_factors.append(f"High-risk symptom: {symptom}")

        # Medical history risks
        for condition in medical_history:
            if any(serious in condition.lower() for serious in ["cancer", "heart", "diabetes", "stroke"]):
                risk_factors.append(f"Medical history: {condition}")

        return risk_factors

    def _generate_risk_recommendations(self, risk_level: str, symptoms: List[str]) -> List[str]:
        """Generate recommendations based on risk level"""
        recommendations = []

        if risk_level == "critical":
            recommendations.extend([
                "Seek immediate medical attention",
                "Call emergency services (911) if symptoms worsen",
                "Do not delay medical evaluation"
            ])
        elif risk_level == "high":
            recommendations.extend([
                "Schedule urgent medical appointment within 24 hours",
                "Contact healthcare provider immediately",
                "Monitor symptoms closely"
            ])
        elif risk_level == "medium":
            recommendations.extend([
                "Schedule medical appointment within 1 week",
                "Consult primary care physician",
                "Track symptoms and changes"
            ])
        else:
            recommendations.extend([
                "Monitor symptoms for changes",
                "Consider routine medical check-up",
                "Practice healthy lifestyle habits"
            ])

        # Symptom-specific recommendations
        if "chest pain" in symptoms:
            recommendations.append("Rest and avoid physical exertion")
        if "fever" in symptoms:
            recommendations.append("Stay hydrated and monitor temperature")
        if "shortness of breath" in symptoms:
            recommendations.append("Avoid allergens and maintain good air quality")

        return recommendations

    def _determine_urgency(self, risk_level: str, symptoms: List[str]) -> str:
        """Determine urgency level"""
        # Override for critical symptoms
        critical_symptoms = ["chest pain", "shortness of breath", "severe headache"]
        if any(symptom in symptoms for symptom in critical_symptoms):
            return "critical"

        urgency_map = {
            "critical": "critical",
            "high": "high",
            "medium": "medium",
            "low": "low",
            "minimal": "low"
        }

        return urgency_map.get(risk_level, "low")

    def _generate_next_steps(self, risk_level: str, urgency: str) -> List[str]:
        """Generate next steps based on risk and urgency"""
        next_steps = []

        if urgency == "critical":
            next_steps.extend([
                "Go to nearest emergency room",
                "Call ambulance if unable to travel",
                "Inform emergency contacts"
            ])
        elif urgency == "high":
            next_steps.extend([
                "Contact healthcare provider immediately",
                "Prepare medical history and current medications",
                "Arrange transportation to medical facility"
            ])
        elif urgency == "medium":
            next_steps.extend([
                "Call primary care physician for appointment",
                "Prepare list of symptoms and timeline",
                "Bring insurance information"
            ])
        else:
            next_steps.extend([
                "Schedule routine check-up",
                "Monitor symptoms for 24-48 hours",
                "Contact provider if symptoms worsen"
            ])

        return next_steps

class MedicalTeamCoordinator:
    """Coordinates the multi-agent medical team"""
    
    def __init__(self):
        self.agents = {
            AgentType.PRIMARY_CARE: PrimaryCareAgent(),
            AgentType.CARDIOLOGY: CardiologyAgent(),
            AgentType.NEUROLOGY: NeurologyAgent(),
            AgentType.PHARMACY: PharmacyAgent(),
            AgentType.RESEARCH: RiskAssessmentAgent(),  # Risk assessment agent
        }
        
        self.cases: Dict[str, MedicalCase] = {}
    
    def create_case(self, symptoms: str, age: Optional[int] = None, 
                   gender: Optional[str] = None, medical_history: List[str] = None,
                   medications: List[str] = None) -> str:
        """Create a new medical case"""
        case_id = f"case_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        case = MedicalCase(
            case_id=case_id,
            patient_symptoms=symptoms,
            patient_age=age,
            patient_gender=gender,
            medical_history=medical_history or [],
            current_medications=medications or [],
            vital_signs={},
            agent_responses=[],
            final_diagnosis=None,
            treatment_plan=None,
            created_at=datetime.now().isoformat(),
            updated_at=datetime.now().isoformat()
        )
        
        self.cases[case_id] = case
        return case_id
    
    def analyze_case(self, case_id: str) -> Dict[str, Any]:
        """Analyze a medical case using all relevant agents"""
        if case_id not in self.cases:
            raise ValueError(f"Case {case_id} not found")
        
        case = self.cases[case_id]
        
        # Get primary care assessment first
        primary_response = self.agents[AgentType.PRIMARY_CARE].analyze(case)
        case.agent_responses.append(primary_response)
        
        # Consult specialists based on primary assessment
        specialists_to_consult = self._determine_specialists(primary_response)
        
        for specialist_type in specialists_to_consult:
            if specialist_type in self.agents:
                specialist_response = self.agents[specialist_type].analyze(case)
                case.agent_responses.append(specialist_response)
        
        # Generate final diagnosis and treatment plan
        final_analysis = self._synthesize_responses(case)
        case.final_diagnosis = final_analysis["diagnosis"]
        case.treatment_plan = final_analysis["treatment_plan"]
        case.updated_at = datetime.now().isoformat()
        
        return {
            "case_id": case_id,
            "primary_assessment": primary_response,
            "specialist_consultations": [
                resp for resp in case.agent_responses 
                if resp.agent_type != AgentType.PRIMARY_CARE
            ],
            "final_diagnosis": case.final_diagnosis,
            "treatment_plan": case.treatment_plan,
            "overall_urgency": self._determine_overall_urgency(case.agent_responses),
            "recommendations": self._compile_recommendations(case.agent_responses),
            "next_steps": self._compile_next_steps(case.agent_responses)
        }
    
    def _determine_specialists(self, primary_response: AgentResponse) -> List[AgentType]:
        """Determine which specialists to consult based on primary assessment"""
        specialists = []
        
        # Parse recommendations to identify needed specialists
        for rec in primary_response.recommendations:
            if "cardiology" in rec.lower():
                specialists.append(AgentType.CARDIOLOGY)
            elif "neurology" in rec.lower():
                specialists.append(AgentType.NEUROLOGY)
            elif "pharmacy" in rec.lower() or "medication" in rec.lower():
                specialists.append(AgentType.PHARMACY)
        
        return list(set(specialists))
    
    def _synthesize_responses(self, case: MedicalCase) -> Dict[str, str]:
        """Synthesize all agent responses into final diagnosis and treatment plan"""
        # This would use more sophisticated reasoning in a real implementation
        diagnoses = []
        treatments = []
        
        for response in case.agent_responses:
            if response.analysis:
                diagnoses.append(f"{response.agent_type.value}: {response.analysis}")
            if response.recommendations:
                treatments.extend(response.recommendations)
        
        return {
            "diagnosis": " | ".join(diagnoses) if diagnoses else "Insufficient information for diagnosis",
            "treatment_plan": " | ".join(treatments) if treatments else "No specific treatment plan available"
        }
    
    def _determine_overall_urgency(self, responses: List[AgentResponse]) -> str:
        """Determine overall urgency based on all agent responses"""
        urgency_levels = {"low": 1, "medium": 2, "high": 3, "critical": 4}
        
        max_urgency = "low"
        for response in responses:
            if hasattr(response, 'urgency') and response.urgency in urgency_levels:
                if urgency_levels[response.urgency] > urgency_levels[max_urgency]:
                    max_urgency = response.urgency
        
        return max_urgency
    
    def _compile_recommendations(self, responses: List[AgentResponse]) -> List[str]:
        """Compile all recommendations from all agents"""
        all_recommendations = []
        for response in responses:
            all_recommendations.extend(response.recommendations)
        
        # Remove duplicates while preserving order
        seen = set()
        unique_recommendations = []
        for rec in all_recommendations:
            if rec not in seen:
                seen.add(rec)
                unique_recommendations.append(rec)
        
        return unique_recommendations
    
    def _compile_next_steps(self, responses: List[AgentResponse]) -> List[str]:
        """Compile all next steps from all agents"""
        all_next_steps = []
        for response in responses:
            all_next_steps.extend(response.next_steps)
        
        # Remove duplicates while preserving order
        seen = set()
        unique_next_steps = []
        for step in all_next_steps:
            if step not in seen:
                seen.add(step)
                unique_next_steps.append(step)
        
        return unique_next_steps
    
    def get_case(self, case_id: str) -> Optional[MedicalCase]:
        """Get a specific case"""
        return self.cases.get(case_id)
    
    def list_cases(self) -> List[str]:
        """List all case IDs"""
        return list(self.cases.keys())

# Global instance of the medical team
medical_team = MedicalTeamCoordinator()

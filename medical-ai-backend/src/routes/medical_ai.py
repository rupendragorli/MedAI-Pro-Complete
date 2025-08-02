from flask import Blueprint, request, jsonify
import os
import openai
import re
import json
from datetime import datetime

medical_ai_bp = Blueprint('medical_ai', __name__)

# Initialize OpenAI client
client = openai.OpenAI(
    api_key=os.getenv('OPENAI_API_KEY'),
    base_url=os.getenv('OPENAI_API_BASE')
)

# Enhanced drug interaction database with dangerous combinations
DANGEROUS_INTERACTIONS = {
    ('aspirin', 'warfarin'): {
        'severity': 'high',
        'description': '⚠️ DANGER: Extremely high bleeding risk. This combination can cause life-threatening hemorrhage.',
        'risk_factors': ['Age > 65', 'History of bleeding', 'Kidney disease'],
        'immediate_action': 'Stop aspirin immediately and consult healthcare provider within 24 hours',
        'alternatives': [
            {'replace': 'aspirin', 'with': 'clopidogrel 75mg once daily', 'reason': 'Lower bleeding risk while maintaining cardiovascular protection'},
            {'replace': 'warfarin', 'with': 'apixaban 5mg twice daily', 'reason': 'Modern anticoagulant with lower bleeding risk'}
        ]
    },
    ('aspirin', 'lisinopril'): {
        'severity': 'high',
        'description': '⚠️ DANGER: This combination significantly increases bleeding risk and kidney damage, especially in patients over 65',
        'risk_factors': ['Age > 65', 'Kidney disease risk', 'Bleeding complications'],
        'immediate_action': 'Consult healthcare provider immediately',
        'alternatives': [
            {'replace': 'aspirin', 'with': 'clopidogrel 75mg once daily', 'reason': 'Lower bleeding risk while maintaining cardiovascular protection'},
            {'replace': 'lisinopril', 'with': 'losartan 50mg once daily', 'reason': 'ARB with better kidney protection profile'}
        ]
    },
    ('metformin', 'contrast_dye'): {
        'severity': 'high',
        'description': '⚠️ DANGER: Risk of lactic acidosis when combined with contrast procedures',
        'risk_factors': ['Kidney disease', 'Dehydration', 'Recent contrast procedures'],
        'immediate_action': 'Stop metformin 48 hours before and after contrast procedures',
        'alternatives': [
            {'replace': 'metformin', 'with': 'insulin sliding scale', 'reason': 'Temporary replacement during contrast procedures'}
        ]
    }
}

# Age-appropriate medication alternatives
AGE_BASED_ALTERNATIVES = {
    'aspirin': {
        'elderly': [
            {'name': 'clopidogrel', 'dosage': '75mg', 'frequency': 'once daily', 'reason': 'Safer for elderly patients, lower GI bleeding risk'},
            {'name': 'low-dose rivaroxaban', 'dosage': '2.5mg', 'frequency': 'twice daily', 'reason': 'Modern anticoagulant with predictable dosing'}
        ],
        'adult': [
            {'name': 'ticagrelor', 'dosage': '90mg', 'frequency': 'twice daily', 'reason': 'Better cardiovascular outcomes in younger patients'}
        ]
    },
    'lisinopril': {
        'elderly': [
            {'name': 'losartan', 'dosage': '25mg', 'frequency': 'once daily', 'reason': 'ARB with better kidney protection, lower starting dose for elderly'},
            {'name': 'amlodipine', 'dosage': '2.5mg', 'frequency': 'once daily', 'reason': 'Calcium channel blocker, different mechanism'}
        ],
        'adult': [
            {'name': 'losartan', 'dosage': '50mg', 'frequency': 'once daily', 'reason': 'ARB with better side effect profile'},
            {'name': 'amlodipine', 'dosage': '5mg', 'frequency': 'once daily', 'reason': 'Effective calcium channel blocker'}
        ]
    },
    'metformin': {
        'elderly': [
            {'name': 'sitagliptin', 'dosage': '100mg', 'frequency': 'once daily', 'reason': 'DPP-4 inhibitor, safer in elderly with kidney concerns'},
            {'name': 'empagliflozin', 'dosage': '10mg', 'frequency': 'once daily', 'reason': 'SGLT2 inhibitor with cardiovascular benefits'}
        ],
        'adult': [
            {'name': 'empagliflozin', 'dosage': '25mg', 'frequency': 'once daily', 'reason': 'SGLT2 inhibitor with weight loss benefits'}
        ]
    }
}

def extract_medications_with_ai(prescription_text):
    """Enhanced medication extraction using OpenAI with better parsing"""
    try:
        prompt = f"""
        Extract medications from this prescription text and return as JSON:
        "{prescription_text}"
        
        Return ONLY a JSON array with this exact format:
        [
            {{
                "name": "medication_name",
                "dosage": "dose_amount",
                "frequency": "how_often",
                "generic_name": "generic_equivalent"
            }}
        ]
        
        Be precise and only include actual medications mentioned.
        """
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=500
        )
        
        result = response.choices[0].message.content.strip()
        # Clean up the response to ensure it's valid JSON
        if result.startswith('```json'):
            result = result.replace('```json', '').replace('```', '').strip()
        
        medications = json.loads(result)
        return medications if isinstance(medications, list) else []
        
    except Exception as e:
        print(f"AI extraction error: {e}")
        # Fallback to regex extraction
        return extract_medications_regex(prescription_text)

def extract_medications_regex(prescription_text):
    """Fallback regex-based medication extraction"""
    medications = []
    
    # Common medication patterns
    patterns = [
        r'(\w+)\s+(\d+(?:\.\d+)?)\s*mg\s+(\w+(?:\s+\w+)*)',
        r'(\w+)\s+(\d+(?:\.\d+)?)\s*mcg\s+(\w+(?:\s+\w+)*)',
        r'(\w+)\s+(\d+(?:\.\d+)?)\s*g\s+(\w+(?:\s+\w+)*)'
    ]
    
    for pattern in patterns:
        matches = re.findall(pattern, prescription_text, re.IGNORECASE)
        for match in matches:
            medications.append({
                'name': match[0].capitalize(),
                'dosage': f"{match[1]}mg",
                'frequency': match[2].lower(),
                'generic_name': match[0].lower()
            })
    
    return medications

def check_dangerous_interactions(medications):
    """Check for dangerous drug interactions"""
    dangerous = []
    
    for i, med1 in enumerate(medications):
        for j, med2 in enumerate(medications[i+1:], i+1):
            drug1 = med1['generic_name'].lower()
            drug2 = med2['generic_name'].lower()
            
            # Check both combinations
            interaction_key = (drug1, drug2)
            reverse_key = (drug2, drug1)
            
            if interaction_key in DANGEROUS_INTERACTIONS:
                interaction = DANGEROUS_INTERACTIONS[interaction_key].copy()
                interaction['drugs'] = [med1['name'], med2['name']]
                dangerous.append(interaction)
            elif reverse_key in DANGEROUS_INTERACTIONS:
                interaction = DANGEROUS_INTERACTIONS[reverse_key].copy()
                interaction['drugs'] = [med1['name'], med2['name']]
                dangerous.append(interaction)
    
    return dangerous

def get_age_appropriate_alternatives(medications, patient_age):
    """Get age-appropriate medication alternatives"""
    alternatives = []
    age_group = 'elderly' if int(patient_age or 0) >= 65 else 'adult'
    
    for med in medications:
        drug_name = med['generic_name'].lower()
        if drug_name in AGE_BASED_ALTERNATIVES:
            if age_group in AGE_BASED_ALTERNATIVES[drug_name]:
                alternatives.append({
                    'originalDrug': f"{med['name']} {med['dosage']}",
                    'suggestedAlternatives': [
                        {
                            **alt,
                            'ageAppropriate': True
                        } for alt in AGE_BASED_ALTERNATIVES[drug_name][age_group]
                    ]
                })
    
    return alternatives

def assess_risk_level(medications, dangerous_interactions, patient_age):
    """Assess overall risk level"""
    if dangerous_interactions:
        return 'high'
    
    high_risk_count = sum(1 for med in medications if med.get('risk') == 'high')
    if high_risk_count > 0:
        return 'high'
    
    medium_risk_count = sum(1 for med in medications if med.get('risk') == 'medium')
    if medium_risk_count > 1:
        return 'medium'
    
    # Age-based risk assessment
    if int(patient_age or 0) >= 75 and len(medications) > 3:
        return 'medium'
    
    return 'low'

def generate_enhanced_recommendations(medications, dangerous_interactions, patient_age, medical_conditions):
    """Generate enhanced AI recommendations"""
    try:
        context = f"""
        Patient Age: {patient_age or 'Not specified'}
        Medical Conditions: {medical_conditions or 'None specified'}
        Medications: {[f"{med['name']} {med['dosage']} {med['frequency']}" for med in medications]}
        Dangerous Interactions: {len(dangerous_interactions)} found
        """
        
        prompt = f"""
        As a clinical pharmacist AI, provide 5 specific, actionable recommendations for this patient:
        
        {context}
        
        Focus on:
        1. Immediate safety concerns
        2. Age-appropriate dosing
        3. Monitoring requirements
        4. Lifestyle modifications
        5. Follow-up care
        
        Use emojis and be specific. Start each with an emoji.
        """
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=400
        )
        
        recommendations = response.choices[0].message.content.strip().split('\n')
        return [rec.strip() for rec in recommendations if rec.strip()]
        
    except Exception as e:
        print(f"AI recommendation error: {e}")
        # Fallback recommendations
        base_recommendations = [
            '🚨 URGENT: Address dangerous drug interactions immediately',
            '👨‍⚕️ Consult healthcare provider within 24-48 hours',
            '📊 Monitor for side effects and drug interactions',
            '💊 Take medications as prescribed by healthcare provider',
            '🔄 Schedule regular follow-up appointments'
        ]
        
        if dangerous_interactions:
            base_recommendations.insert(0, '⚠️ CRITICAL: Replace dangerous drug combinations immediately')
        
        if int(patient_age or 0) >= 65:
            base_recommendations.append('👴 Consider age-appropriate dosing adjustments')
        
        return base_recommendations

@medical_ai_bp.route('/analyze-prescription', methods=['POST'])
def analyze_prescription():
    try:
        data = request.get_json()
        prescription_text = data.get('prescription_text', '')
        patient_age = data.get('patient_age', '')
        patient_weight = data.get('patient_weight', '')
        medical_conditions = data.get('medical_conditions', '')
        
        if not prescription_text.strip():
            return jsonify({'success': False, 'error': 'Prescription text is required'})
        
        # Extract medications using AI
        medications = extract_medications_with_ai(prescription_text)
        
        # Assign risk levels to medications
        for med in medications:
            drug_name = med['generic_name'].lower()
            if drug_name in ['warfarin', 'digoxin', 'lithium']:
                med['risk'] = 'high'
            elif drug_name in ['aspirin', 'lisinopril', 'metformin']:
                med['risk'] = 'medium'
            else:
                med['risk'] = 'low'
            
            # Add alternatives for high-risk medications
            if med['risk'] == 'high' and drug_name in AGE_BASED_ALTERNATIVES:
                age_group = 'elderly' if int(patient_age or 0) >= 65 else 'adult'
                if age_group in AGE_BASED_ALTERNATIVES[drug_name]:
                    med['alternatives'] = AGE_BASED_ALTERNATIVES[drug_name][age_group]
                else:
                    med['alternatives'] = []
            else:
                med['alternatives'] = []
        
        # Check for dangerous interactions
        dangerous_interactions = check_dangerous_interactions(medications)
        
        # Get age-appropriate alternatives
        suggested_alternatives = get_age_appropriate_alternatives(medications, patient_age)
        
        # Assess overall risk
        risk_score = assess_risk_level(medications, dangerous_interactions, patient_age)
        
        # Check if medications are age-appropriate
        age_appropriate = len(dangerous_interactions) == 0 and risk_score != 'high'
        
        # Generate regular interactions (non-dangerous)
        regular_interactions = []
        if not dangerous_interactions:  # Only show regular interactions if no dangerous ones
            for i, med1 in enumerate(medications):
                for j, med2 in enumerate(medications[i+1:], i+1):
                    # Simple interaction check
                    if med1['generic_name'].lower() in ['aspirin'] and med2['generic_name'].lower() in ['lisinopril']:
                        regular_interactions.append({
                            'drugs': [med1['name'], med2['name']],
                            'severity': 'moderate',
                            'description': 'May increase risk of kidney problems when used together'
                        })
        
        # Generate enhanced recommendations
        recommendations = generate_enhanced_recommendations(
            medications, dangerous_interactions, patient_age, medical_conditions
        )
        
        # Create analysis summary
        analysis_summary = f"Analyzed {len(medications)} medications. Risk level: {risk_score.upper()}. "
        if dangerous_interactions:
            analysis_summary += f"Found {len(dangerous_interactions)} dangerous interactions requiring immediate attention."
        else:
            analysis_summary += "No dangerous interactions detected."
        
        return jsonify({
            'success': True,
            'extracted_drugs': medications,
            'interactions': regular_interactions,
            'dangerous_interactions': dangerous_interactions,
            'suggested_alternatives': suggested_alternatives,
            'recommendations': recommendations,
            'analysis_summary': analysis_summary,
            'risk_score': risk_score,
            'age_appropriate': age_appropriate,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        print(f"Analysis error: {e}")
        return jsonify({
            'success': False,
            'error': f'Analysis failed: {str(e)}'
        })

@medical_ai_bp.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'MedAI Pro - Enhanced Medical Prescription Analysis',
        'features': [
            'Dangerous interaction detection',
            'Age-appropriate alternatives',
            'AI-powered recommendations',
            'Risk assessment',
            'OpenAI integration'
        ],
        'timestamp': datetime.now().isoformat()
    })

@medical_ai_bp.route('/models-info', methods=['GET'])
def models_info():
    return jsonify({
        'ai_models': {
            'primary': 'OpenAI GPT-3.5-turbo',
            'fallback': 'Regex pattern matching',
            'features': [
                'Natural language processing',
                'Medical entity recognition',
                'Drug interaction analysis',
                'Age-based recommendations'
            ]
        },
        'databases': {
            'dangerous_interactions': len(DANGEROUS_INTERACTIONS),
            'age_based_alternatives': len(AGE_BASED_ALTERNATIVES)
        },
        'capabilities': [
            'Prescription text analysis',
            'Dangerous interaction detection',
            'Alternative medication suggestions',
            'Risk level assessment',
            'Age-appropriate dosing'
        ]
    })


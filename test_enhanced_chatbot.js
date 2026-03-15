// Test script for enhanced medical chatbot
const fetch = require('node-fetch');

async function testChatbot() {
  const testCases = [
    "I have fever headache body aches fatigue",
    "I have a sore throat and cough",
    "I have chest pain",
    "I have stomach pain and acidity",
    "I'm feeling dizzy and tired",
    "I have a cold with runny nose"
  ];

  console.log('🧪 Testing Enhanced Medical Chatbot\n');

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`\n📝 Test ${i + 1}: "${testCase}"`);
    
    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: testCase }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Response: ${data.content.substring(0, 100)}...`);
        console.log(`🎯 Detected Conditions: ${data.detected_conditions?.join(', ') || 'None'}`);
        console.log(`📊 Confidence: ${Math.round(data.confidence * 100)}%`);
        console.log(`⚠️ Severity: ${data.severity}`);
      } else {
        console.log(`❌ Error: ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  }
}

testChatbot(); 
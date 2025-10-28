// Integration Example: How to use the new Azure Voice Service in HealthApp
import React, { useState, useEffect } from 'react';
import { useVoiceService } from '../hooks/useVoiceService';
import { getAzureConfig } from '../config/azureConfig';
import VoiceTroubleshoot from './VoiceTroubleshoot';
import VoiceTest from './VoiceTest';
import VoiceRecognitionTest from './VoiceRecognitionTest';
import WebSpeechDiagnostic from './WebSpeechDiagnostic';
import TextInputFallback from './TextInputFallback';

// Example integration in your existing HealthApp component
const HealthAppWithAzureVoice: React.FC = () => {
  const [userLanguage, setUserLanguage] = useState<'en' | 'hi'>('en'); // Start with English for better compatibility
  const [isEnhancedChatOpen, setIsEnhancedChatOpen] = useState(false);
  const [showTroubleshoot, setShowTroubleshoot] = useState(false);
  const [showVoiceTest, setShowVoiceTest] = useState(false);
  const [showVoiceRecognitionTest, setShowVoiceRecognitionTest] = useState(false);
  const [showWebSpeechDiagnostic, setShowWebSpeechDiagnostic] = useState(false);
  const [showTextFallback, setShowTextFallback] = useState(false);
  
  // Initialize voice service with Azure configuration
  const {
    isListening,
    isProcessing,
    isReady,
    error,
    startListening,
    stopListening,
    getAIResponse,
    speak,
    clearHistory
  } = useVoiceService({
    onTranscription: (result: { text: string; isFinal: boolean }) => {
      console.log('Live transcription:', result);
      if (result.isFinal) {
        // Process the transcribed text
        handleVoiceInput(result.text);
      }
    },
    onError: (error: string) => {
      console.error('Voice service error:', error);
    },
    onAIResponse: (response: string) => {
      console.log('AI Response:', response);
      // Auto-speak the response
      speak(response, {
        language: userLanguage === 'hi' ? 'hi-IN' : 'en-US',
        rate: 0.9,
        pitch: 1.0
      });
    },
    userContext: {
      name: 'Mrs. Sharma',
      age: 68,
      preferredLanguage: userLanguage,
      medicalConditions: ['Type 2 Diabetes', 'Hypertension', 'Osteoarthritis']
    }
  });

  // Handle voice input
  const handleVoiceInput = async (text: string) => {
    try {
      const response = await getAIResponse(text);
      console.log('AI Response:', response);
    } catch (error) {
      console.error('Failed to get AI response:', error);
    }
  };

  // Handle text input fallback
  const handleTextInput = async (text: string) => {
    try {
      const response = await getAIResponse(text);
      console.log('AI Response:', response);
      // Auto-speak the response
      speak(response, {
        language: userLanguage === 'hi' ? 'hi-IN' : 'en-US',
        rate: 0.9,
        pitch: 1.0
      });
    } catch (error) {
      console.error('Failed to get AI response:', error);
    }
  };

  // Test Azure connection on component mount
  useEffect(() => {
    const testConnection = async () => {
      try {
        const config = getAzureConfig();
        console.log('Azure Config:', {
          endpoint: config.openAI.endpoint,
          hasApiKey: !!config.openAI.apiKey,
          deployment: config.openAI.deploymentName,
          hasTTSKey: !!config.tts?.apiKey,
          ttsRegion: config.tts?.region
        });
        
        if (isReady) {
          console.log('✅ Voice service is ready!');
        } else {
          console.log('⚠️ Voice service not ready yet...');
        }
      } catch (error) {
        console.error('Failed to test Azure connection:', error);
      }
    };

    testConnection();
  }, [isReady]);

  return (
    <div style={{ padding: '20px' }}>
      <h1>🏥 Health App with Azure Voice Integration</h1>
      
      {/* Service Status */}
      <div style={{ 
        background: '#f0f9ff', 
        padding: '15px', 
        borderRadius: '10px', 
        marginBottom: '20px',
        border: '2px solid #0ea5e9'
      }}>
        <h3>🔧 Service Status</h3>
        <p><strong>Voice Service:</strong> {isReady ? '✅ Ready' : '❌ Not Ready'}</p>
        <p><strong>Listening:</strong> {isListening ? '🎤 Active' : '🔇 Inactive'}</p>
        <p><strong>Processing:</strong> {isProcessing ? '🤖 Thinking...' : '✅ Ready'}</p>
        {error && <p style={{ color: 'red' }}><strong>Error:</strong> {error}</p>}
      </div>

      {/* Voice Controls */}
      <div style={{ 
        background: '#f0fdf4', 
        padding: '15px', 
        borderRadius: '10px', 
        marginBottom: '20px',
        border: '2px solid #22c55e'
      }}>
        <h3>🎤 Voice Controls</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <button
            onClick={() => {
              const language = userLanguage === 'hi' ? 'hi-IN' : 'en-US';
              startListening(language);
            }}
            disabled={!isReady || isListening}
            style={{
              background: isListening ? '#ef4444' : '#22c55e',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: isReady && !isListening ? 'pointer' : 'not-allowed',
              opacity: isReady && !isListening ? 1 : 0.6
            }}
          >
            {isListening ? '🎤 Stop Listening' : '🎙️ Start Listening'}
          </button>
          
          <button
            onClick={stopListening}
            disabled={!isListening}
            style={{
              background: '#6b7280',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: isListening ? 'pointer' : 'not-allowed',
              opacity: isListening ? 1 : 0.6
            }}
          >
            🔇 Stop
          </button>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setUserLanguage(userLanguage === 'hi' ? 'en' : 'hi')}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🌐 Switch to {userLanguage === 'hi' ? 'English' : 'Hindi'}
          </button>
          
          <button
            onClick={clearHistory}
            style={{
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🗑️ Clear History
          </button>
          
          <button
            onClick={() => setShowTroubleshoot(true)}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🔧 Troubleshoot Voice
          </button>
          
          <button
            onClick={() => setShowVoiceTest(true)}
            style={{
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🧪 Test Voice Recognition
          </button>
          
          <button
            onClick={() => setShowVoiceRecognitionTest(true)}
            style={{
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🎯 JS Code Pattern Test
          </button>
          
          <button
            onClick={() => setShowTextFallback(true)}
            style={{
              background: '#10b981',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            💬 Text Input (Fallback)
          </button>
        </div>
      </div>

      {/* Test Voice Output */}
      <div style={{ 
        background: '#fef3c7', 
        padding: '15px', 
        borderRadius: '10px', 
        marginBottom: '20px',
        border: '2px solid #f59e0b'
      }}>
        <h3>🔊 Test Voice Output</h3>
        <button
          onClick={() => {
            const testText = userLanguage === 'hi' 
              ? 'नमस्ते! मैं आशा हूं, आपकी AI स्वास्थ्य सहायक।'
              : 'Hello! I am Asha, your AI health companion.';
            
            speak(testText, {
              language: userLanguage === 'hi' ? 'hi-IN' : 'en-US',
              rate: 0.9,
              pitch: 1.0,
              volume: 0.9
            });
          }}
          disabled={!isReady}
          style={{
            background: '#f59e0b',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: isReady ? 'pointer' : 'not-allowed',
            opacity: isReady ? 1 : 0.6
          }}
        >
          🔊 Test Voice ({userLanguage === 'hi' ? 'Hindi' : 'English'})
        </button>
      </div>

      {/* Instructions */}
      <div style={{ 
        background: '#f8fafc', 
        padding: '15px', 
        borderRadius: '10px',
        border: '2px solid #e2e8f0'
      }}>
        <h3>📋 How to Use</h3>
        <ol>
          <li><strong>Setup:</strong> Make sure your Azure credentials are configured in <code>.env.local</code></li>
          <li><strong>Language:</strong> Switch between Hindi and English using the language button</li>
          <li><strong>Voice Input:</strong> Click "Start Listening" and speak naturally</li>
          <li><strong>Voice Output:</strong> AI responses will be automatically spoken</li>
          <li><strong>Test:</strong> Use the "Test Voice" button to verify TTS is working</li>
        </ol>
        
        <div style={{ marginTop: '15px', padding: '10px', background: '#e0f2fe', borderRadius: '6px' }}>
          <strong>💡 Pro Tip:</strong> The voice service supports both Azure TTS (high quality) and Web Speech API (fallback).
          Make sure your Azure Speech Service is configured for the best experience!
        </div>
      </div>

      {/* Troubleshoot Modal */}
      {showTroubleshoot && (
        <VoiceTroubleshoot onClose={() => setShowTroubleshoot(false)} />
      )}

      {/* Voice Test Modal */}
      {showVoiceTest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '15px',
            maxWidth: '90%',
            maxHeight: '90%',
            overflow: 'auto',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowVoiceTest(false)}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              ❌ Close
            </button>
            <VoiceTest />
          </div>
        </div>
      )}

      {/* Voice Recognition Test Modal (JS Code Patterns) */}
      {showVoiceRecognitionTest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '15px',
            maxWidth: '90%',
            maxHeight: '90%',
            overflow: 'auto',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowVoiceRecognitionTest(false)}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              ❌ Close
            </button>
            <VoiceRecognitionTest />
          </div>
        </div>
      )}

      {/* Web Speech API Diagnostic Modal */}
      {showWebSpeechDiagnostic && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '15px',
            maxWidth: '90%',
            maxHeight: '90%',
            overflow: 'auto',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowWebSpeechDiagnostic(false)}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              ❌ Close
            </button>
            <WebSpeechDiagnostic />
          </div>
        </div>
      )}

      {/* Text Input Fallback Modal */}
      {showTextFallback && (
        <TextInputFallback
          onSubmit={handleTextInput}
          onClose={() => setShowTextFallback(false)}
          language={userLanguage}
        />
      )}
    </div>
  );
};

export default HealthAppWithAzureVoice;

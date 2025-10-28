// Simple Web Speech API Diagnostic Tool
import React, { useState, useEffect } from 'react';

const WebSpeechDiagnostic: React.FC = () => {
  const [results, setResults] = useState<any>({});
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runDiagnostics = async () => {
    setIsRunning(true);
    setTestResults([]);
    addResult('🔍 Starting Web Speech API diagnostics...');

    const diagnostics: any = {};

    // Test 1: Basic environment checks
    addResult('📋 Test 1: Environment checks');
    diagnostics.secureContext = window.isSecureContext || window.location.hostname === 'localhost';
    diagnostics.protocol = window.location.protocol;
    diagnostics.hostname = window.location.hostname;
    diagnostics.userAgent = navigator.userAgent;

    addResult(`✅ Secure context: ${diagnostics.secureContext}`);
    addResult(`✅ Protocol: ${diagnostics.protocol}`);
    addResult(`✅ Hostname: ${diagnostics.hostname}`);

    // Test 2: Browser support
    addResult('📋 Test 2: Browser support');
    diagnostics.webkitSupport = 'webkitSpeechRecognition' in window;
    diagnostics.speechSupport = 'SpeechRecognition' in window;
    diagnostics.hasSupport = diagnostics.webkitSupport || diagnostics.speechSupport;

    addResult(`✅ WebKit support: ${diagnostics.webkitSupport}`);
    addResult(`✅ Standard support: ${diagnostics.speechSupport}`);
    addResult(`✅ Has support: ${diagnostics.hasSupport}`);

    if (!diagnostics.hasSupport) {
      addResult('❌ Web Speech API not supported in this browser');
      setResults(diagnostics);
      setIsRunning(false);
      return;
    }

    // Test 3: Microphone permissions
    addResult('📋 Test 3: Microphone permissions');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      diagnostics.microphonePermission = true;
      addResult('✅ Microphone permission granted');
      stream.getTracks().forEach(track => track.stop());
    } catch (error: any) {
      diagnostics.microphonePermission = false;
      diagnostics.microphoneError = error.message;
      addResult(`❌ Microphone permission denied: ${error.message}`);
    }

    // Test 4: Speech Recognition creation
    addResult('📋 Test 4: Speech Recognition creation');
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      diagnostics.recognitionCreated = true;
      addResult('✅ Speech Recognition instance created');

      // Test 5: Basic configuration
      addResult('📋 Test 5: Basic configuration');
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;
      addResult('✅ Basic configuration applied');

      // Test 6: Event handlers
      addResult('📋 Test 6: Event handlers');
      let hasStarted = false;
      let hasError = false;
      let errorDetails = '';

      recognition.onstart = () => {
        hasStarted = true;
        addResult('✅ Speech recognition started successfully');
      };

      recognition.onerror = (event: any) => {
        hasError = true;
        errorDetails = event.error;
        addResult(`❌ Speech recognition error: ${event.error}`);
        addResult(`❌ Error details: ${JSON.stringify(event)}`);
      };

      recognition.onend = () => {
        addResult('✅ Speech recognition ended');
      };

      recognition.onresult = (event: any) => {
        addResult(`✅ Speech result received: ${event.results.length} results`);
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          const confidence = result[0].confidence;
          addResult(`  Result ${i}: "${transcript}" (confidence: ${confidence}, isFinal: ${result.isFinal})`);
        }
      };

      addResult('✅ Event handlers attached');

      // Test 7: Start recognition
      addResult('📋 Test 7: Starting recognition...');
      try {
        recognition.start();
        addResult('✅ Recognition start() called successfully');
        
        // Wait for results
        setTimeout(() => {
          if (!hasStarted) {
            addResult('❌ Recognition did not start within 3 seconds');
          }
          if (hasError) {
            addResult(`❌ Recognition failed with error: ${errorDetails}`);
          }
          
          diagnostics.recognitionStarted = hasStarted;
          diagnostics.recognitionError = hasError ? errorDetails : null;
          
          setResults(diagnostics);
          setIsRunning(false);
        }, 3000);

      } catch (startError: any) {
        addResult(`❌ Failed to start recognition: ${startError.message}`);
        diagnostics.startError = startError.message;
        setResults(diagnostics);
        setIsRunning(false);
      }

    } catch (creationError: any) {
      addResult(`❌ Failed to create Speech Recognition: ${creationError.message}`);
      diagnostics.creationError = creationError.message;
      setResults(diagnostics);
      setIsRunning(false);
    }
  };

  const getRecommendations = () => {
    const recommendations = [];

    if (!results.secureContext) {
      recommendations.push('🔒 Use HTTPS or localhost for speech recognition');
    }

    if (!results.hasSupport) {
      recommendations.push('🌐 Use Chrome, Safari, or Edge browser');
    }

    if (results.microphonePermission === false) {
      recommendations.push('🎤 Allow microphone permissions in browser settings');
    }

    if (results.recognitionError) {
      switch (results.recognitionError) {
        case 'not-allowed':
          recommendations.push('🎤 Microphone permission denied - allow in browser settings');
          break;
        case 'no-speech':
          recommendations.push('🔇 No speech detected - try speaking louder');
          break;
        case 'audio-capture':
          recommendations.push('🎤 Microphone not found - check hardware');
          break;
        case 'network':
          recommendations.push('🌐 Network error - check internet connection');
          break;
        case 'service-not-allowed':
          recommendations.push('🚫 Speech service blocked - try different browser');
          break;
        default:
          recommendations.push(`❓ Unknown error: ${results.recognitionError}`);
      }
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ All checks passed! Voice recognition should work.');
    }

    return recommendations;
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🔍 Web Speech API Diagnostic Tool</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          style={{
            background: isRunning ? '#6b7280' : '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '15px 30px',
            borderRadius: '8px',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          {isRunning ? '🔄 Running Diagnostics...' : '🔍 Run Full Diagnostics'}
        </button>
      </div>

      {/* Test Results */}
      <div style={{ 
        background: '#f8fafc', 
        padding: '15px', 
        borderRadius: '10px',
        marginBottom: '20px',
        border: '2px solid #e2e8f0',
        maxHeight: '400px',
        overflow: 'auto'
      }}>
        <h3>📊 Test Results</h3>
        {testResults.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Click "Run Full Diagnostics" to start testing...</p>
        ) : (
          <div style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            {testResults.map((result, index) => (
              <div key={index} style={{ 
                marginBottom: '5px',
                color: result.includes('❌') ? '#ef4444' : result.includes('✅') ? '#22c55e' : '#374151'
              }}>
                {result}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      {testResults.length > 0 && (
        <div style={{ 
          background: '#f0f9ff', 
          padding: '15px', 
          borderRadius: '10px',
          border: '2px solid #0ea5e9'
        }}>
          <h3>💡 Recommendations</h3>
          <ul style={{ margin: '10px 0', paddingLeft: '20px' }}>
            {getRecommendations().map((rec, index) => (
              <li key={index} style={{ marginBottom: '5px' }}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick Fixes */}
      <div style={{ 
        background: '#fef3c7', 
        padding: '15px', 
        borderRadius: '10px',
        marginTop: '20px',
        border: '2px solid #f59e0b'
      }}>
        <h3>🚀 Quick Fixes</h3>
        <ol>
          <li><strong>Chrome Browser:</strong> Use Chrome for best Web Speech API support</li>
          <li><strong>HTTPS/Localhost:</strong> Make sure you're on localhost or HTTPS</li>
          <li><strong>Microphone:</strong> Allow microphone permissions when prompted</li>
          <li><strong>Refresh:</strong> Try refreshing the page after allowing permissions</li>
          <li><strong>Hardware:</strong> Check if microphone is working in other apps</li>
        </ol>
      </div>

      {/* Alternative Solutions */}
      <div style={{ 
        background: '#f0fdf4', 
        padding: '15px', 
        borderRadius: '10px',
        marginTop: '20px',
        border: '2px solid #22c55e'
      }}>
        <h3>🔄 Alternative Solutions</h3>
        <p>If Web Speech API doesn't work:</p>
        <ul>
          <li><strong>Text Input:</strong> Use the "💬 Text Input (Fallback)" button</li>
          <li><strong>Different Browser:</strong> Try Chrome or Edge</li>
          <li><strong>Different Device:</strong> Test on another computer</li>
          <li><strong>Azure Speech SDK:</strong> Use Azure Speech-to-Text instead</li>
        </ul>
      </div>
    </div>
  );
};

export default WebSpeechDiagnostic;

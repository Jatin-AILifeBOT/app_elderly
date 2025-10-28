// Simple Voice Recognition Test Component
import React, { useState, useEffect } from 'react';

const VoiceTest: React.FC = () => {
  const [status, setStatus] = useState<string>('Initializing...');
  const [transcript, setTranscript] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [diagnostics, setDiagnostics] = useState<any>({});

  useEffect(() => {
    // Run diagnostics
    const runDiagnostics = () => {
      const results: any = {};
      
      // Check secure context
      results.secureContext = window.isSecureContext || window.location.hostname === 'localhost';
      results.protocol = window.location.protocol;
      results.hostname = window.location.hostname;
      
      // Check browser support
      results.webkitSupport = 'webkitSpeechRecognition' in window;
      results.speechSupport = 'SpeechRecognition' in window;
      results.hasSupport = results.webkitSupport || results.speechSupport;
      
      // Check user agent
      results.userAgent = navigator.userAgent;
      results.isChrome = /Chrome/.test(navigator.userAgent);
      results.isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
      results.isFirefox = /Firefox/.test(navigator.userAgent);
      
      setDiagnostics(results);
      
      if (!results.secureContext) {
        setStatus('❌ Not secure context - need HTTPS or localhost');
        return;
      }
      
      if (!results.hasSupport) {
        setStatus('❌ Speech recognition not supported');
        return;
      }
      
      setStatus('✅ Ready to test');
    };

    runDiagnostics();
  }, []);

  const initializeRecognition = () => {
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRecognition();
      
      // Simple configuration
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';
      
      rec.onstart = () => {
        setIsListening(true);
        setStatus('🎤 Listening...');
      };
      
      rec.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscript(finalTranscript || interimTranscript);
        
        if (finalTranscript) {
          setStatus('✅ Speech recognized!');
          setIsListening(false);
        }
      };
      
      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setStatus(`❌ Error: ${event.error}`);
        setIsListening(false);
      };
      
      rec.onend = () => {
        setIsListening(false);
        setStatus('🔇 Recognition ended');
      };
      
      setRecognition(rec);
      setStatus('✅ Recognition initialized');
      
    } catch (error) {
      console.error('Failed to initialize recognition:', error);
      setStatus(`❌ Initialization failed: ${error}`);
    }
  };

  const startListening = () => {
    if (recognition) {
      try {
        recognition.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setStatus(`❌ Start failed: ${error}`);
      }
    } else {
      setStatus('❌ Recognition not initialized');
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const testMicrophone = async () => {
    try {
      setStatus('🎤 Testing microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus('✅ Microphone access granted');
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Microphone test failed:', error);
      setStatus(`❌ Microphone test failed: ${error}`);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🎤 Voice Recognition Test</h1>
      
      {/* Status */}
      <div style={{ 
        background: '#f0f9ff', 
        padding: '15px', 
        borderRadius: '10px', 
        marginBottom: '20px',
        border: '2px solid #0ea5e9'
      }}>
        <h3>Status: {status}</h3>
        <p>Transcript: {transcript || 'No speech detected yet'}</p>
        <p>Listening: {isListening ? '🎤 Yes' : '🔇 No'}</p>
      </div>

      {/* Controls */}
      <div style={{ 
        background: '#f0fdf4', 
        padding: '15px', 
        borderRadius: '10px', 
        marginBottom: '20px',
        border: '2px solid #22c55e'
      }}>
        <h3>Controls</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={initializeRecognition}
            disabled={!diagnostics.hasSupport}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            🔧 Initialize Recognition
          </button>
          
          <button
            onClick={startListening}
            disabled={!recognition || isListening}
            style={{
              background: isListening ? '#ef4444' : '#22c55e',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            {isListening ? '🔇 Stop' : '🎤 Start Listening'}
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
              cursor: 'pointer'
            }}
          >
            ⏹️ Stop
          </button>
          
          <button
            onClick={testMicrophone}
            style={{
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            🎤 Test Microphone
          </button>
        </div>
      </div>

      {/* Diagnostics */}
      <div style={{ 
        background: '#f8fafc', 
        padding: '15px', 
        borderRadius: '10px',
        border: '2px solid #e2e8f0'
      }}>
        <h3>System Diagnostics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <p><strong>Secure Context:</strong> {diagnostics.secureContext ? '✅ Yes' : '❌ No'}</p>
            <p><strong>Protocol:</strong> {diagnostics.protocol}</p>
            <p><strong>Hostname:</strong> {diagnostics.hostname}</p>
          </div>
          <div>
            <p><strong>WebKit Support:</strong> {diagnostics.webkitSupport ? '✅ Yes' : '❌ No'}</p>
            <p><strong>Standard Support:</strong> {diagnostics.speechSupport ? '✅ Yes' : '❌ No'}</p>
            <p><strong>Has Support:</strong> {diagnostics.hasSupport ? '✅ Yes' : '❌ No'}</p>
          </div>
        </div>
        
        <div style={{ marginTop: '15px' }}>
          <p><strong>Browser:</strong> {diagnostics.isChrome ? 'Chrome' : diagnostics.isSafari ? 'Safari' : diagnostics.isFirefox ? 'Firefox' : 'Other'}</p>
          <p><strong>User Agent:</strong> {diagnostics.userAgent}</p>
        </div>
      </div>

      {/* Instructions */}
      <div style={{ 
        background: '#fef3c7', 
        padding: '15px', 
        borderRadius: '10px',
        marginTop: '20px',
        border: '2px solid #f59e0b'
      }}>
        <h3>How to Test</h3>
        <ol>
          <li><strong>Check Status:</strong> Should show "✅ Ready to test"</li>
          <li><strong>Initialize:</strong> Click "Initialize Recognition"</li>
          <li><strong>Test Microphone:</strong> Click "Test Microphone" to check permissions</li>
          <li><strong>Start Listening:</strong> Click "Start Listening"</li>
          <li><strong>Speak:</strong> Say something clearly</li>
          <li><strong>Check Result:</strong> Should appear in transcript</li>
        </ol>
        
        <div style={{ marginTop: '15px', padding: '10px', background: '#e0f2fe', borderRadius: '6px' }}>
          <strong>💡 Tips:</strong>
          <ul>
            <li>Use Chrome or Edge browser for best results</li>
            <li>Make sure you're on localhost or HTTPS</li>
            <li>Allow microphone permissions when prompted</li>
            <li>Speak clearly and not too fast</li>
            <li>Try English first, then other languages</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoiceTest;

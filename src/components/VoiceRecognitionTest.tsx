// Simple Voice Recognition Test (Based on your JS code patterns)
import React, { useState, useEffect } from 'react';

const VoiceRecognitionTest: React.FC = () => {
  const [status, setStatus] = useState<string>('Initializing...');
  const [transcript, setTranscript] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [recognitionState, setRecognitionState] = useState<'inactive' | 'starting' | 'active' | 'stopping'>('inactive');
  const [diagnostics, setDiagnostics] = useState<any>({});

  useEffect(() => {
    // Run diagnostics (like your JS code)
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

  const setupSpeechRecognition = () => {
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const rec = new SpeechRecognition();
      
      // Configure like your JS code
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.maxAlternatives = 1;
      
      // Enhanced error handling (like your JS code)
      rec.onerror = (event: any) => {
        console.error('🚨 Speech recognition error:', event.error);
        
        setIsListening(false);
        setRecognitionState('inactive');
        
        let errorMessage = 'Voice recognition error. Please try again.';
        let shouldRetry = false;
        let retryDelay = 1000;
        
        switch (event.error) {
          case 'no-speech':
            console.log('🔇 No speech detected, continuing to listen...');
            return; // Don't show error for no-speech
          case 'audio-capture':
            errorMessage = 'Microphone not found. Please check your microphone.';
            shouldRetry = true;
            retryDelay = 800;
            break;
          case 'not-allowed':
            errorMessage = 'Microphone permission denied. Please allow microphone access.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your internet connection.';
            shouldRetry = true;
            retryDelay = 1500;
            break;
          case 'service-not-allowed':
            errorMessage = 'Speech service not allowed. Please try again.';
            break;
          case 'bad-grammar':
            errorMessage = 'Speech recognition grammar error. Please try again.';
            shouldRetry = true;
            retryDelay = 600;
            break;
          case 'aborted':
            errorMessage = 'Speech recognition was aborted. Please try again.';
            shouldRetry = true;
            retryDelay = 500;
            break;
          default:
            errorMessage = `Voice recognition error: ${event.error}. Please try again.`;
            shouldRetry = true;
            retryDelay = 600;
        }
        
        setStatus(`❌ ${errorMessage}`);
        
        // Auto-retry for recoverable errors (like your JS code)
        if (shouldRetry) {
          console.log(`🔄 Attempting auto-recovery in ${retryDelay}ms...`);
          setTimeout(() => {
            if (rec && recognitionState === 'inactive') {
              try {
                console.log('🎤 Auto-restarting speech recognition...');
                setRecognitionState('starting');
                setIsListening(true);
                rec.start();
                console.log('✅ Auto-restart successful');
              } catch (retryError) {
                console.error('❌ Auto-restart failed:', retryError);
                setRecognitionState('inactive');
                setIsListening(false);
              }
            }
          }, retryDelay);
        }
      };

      rec.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          const confidence = result[0].confidence || 0.8;
          
          console.log(`Result ${i}: "${transcript}" (isFinal: ${result.isFinal}, confidence: ${confidence})`);
          
          // Only process results with reasonable confidence
          if (confidence < 0.6) {
            console.log('🔇 Low confidence result, skipping:', transcript);
            continue;
          }
          
          if (result.isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        const currentText = finalTranscript + interimTranscript;
        setTranscript(currentText);
        
        if (finalTranscript.trim()) {
          console.log('✅ Final transcript received:', finalTranscript.trim());
          setStatus('✅ Speech recognized!');
        } else if (interimTranscript.trim()) {
          setStatus('🎤 Listening...');
        }
      };

      rec.onend = () => {
        console.log('🔇 Speech recognition ended');
        setRecognitionState('inactive');
        setIsListening(false);
        
        // Auto-restart (like your JS code)
        if (rec && recognitionState === 'inactive') {
          console.log('🔄 Auto-restarting speech recognition...');
          setTimeout(() => {
            try {
              setRecognitionState('starting');
              setIsListening(true);
              rec.start();
              console.log('✅ Auto-restart successful');
            } catch (error) {
              console.error('❌ Auto-restart failed:', error);
              setRecognitionState('inactive');
              setIsListening(false);
            }
          }, 100);
        }
      };

      rec.onstart = () => {
        console.log('🎤 Speech recognition started successfully');
        setRecognitionState('active');
        setIsListening(true);
        setStatus('🎤 Listening...');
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
      // Check if recognition is already running (like your JS code)
      if (isListening) {
        console.log('🎤 Speech recognition already running, skipping start');
        return;
      }

      // Stop any existing recognition gracefully
      if (recognitionState === 'active' || recognitionState === 'starting') {
        try {
          recognition.stop();
          console.log('🔄 Stopped existing recognition before restart');
        } catch (error) {
          console.warn('Warning stopping existing recognition:', error);
        }
      }

      try {
        console.log('🎤 Starting speech recognition...');
        setRecognitionState('starting');
        setIsListening(true);
        recognition.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setRecognitionState('inactive');
        setIsListening(false);
        setStatus(`❌ Start failed: ${error}`);
      }
    } else {
      setStatus('❌ Recognition not initialized');
    }
  };

  const stopListening = () => {
    if (recognition && (recognitionState === 'active' || recognitionState === 'starting')) {
      try {
        setRecognitionState('stopping');
        recognition.stop();
        console.log('✅ Speech recognition stop requested');
      } catch (error) {
        console.error('❌ Error stopping speech recognition:', error);
        setRecognitionState('inactive');
      }
    } else {
      setRecognitionState('inactive');
    }
    
    setIsListening(false);
    setStatus('🔇 Recognition stopped');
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
      <h1>🎤 Voice Recognition Test (JS Code Patterns)</h1>
      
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
        <p>Recognition State: {recognitionState}</p>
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
            onClick={setupSpeechRecognition}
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
        <h3>How to Test (Based on Your JS Code)</h3>
        <ol>
          <li><strong>Check Status:</strong> Should show "✅ Ready to test"</li>
          <li><strong>Initialize:</strong> Click "Initialize Recognition"</li>
          <li><strong>Test Microphone:</strong> Click "Test Microphone" to check permissions</li>
          <li><strong>Start Listening:</strong> Click "Start Listening"</li>
          <li><strong>Speak:</strong> Say something clearly</li>
          <li><strong>Check Result:</strong> Should appear in transcript</li>
          <li><strong>Auto-restart:</strong> Recognition should auto-restart when it ends</li>
        </ol>
        
        <div style={{ marginTop: '15px', padding: '10px', background: '#e0f2fe', borderRadius: '6px' }}>
          <strong>💡 Key Features from Your JS Code:</strong>
          <ul>
            <li>✅ <strong>Auto-restart</strong> - Recognition restarts automatically when it ends</li>
            <li>✅ <strong>Error recovery</strong> - Auto-retry for recoverable errors</li>
            <li>✅ <strong>State management</strong> - Proper recognition state tracking</li>
            <li>✅ <strong>Confidence filtering</strong> - Only process high-confidence results</li>
            <li>✅ <strong>Continuous mode</strong> - Keeps listening until manually stopped</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoiceRecognitionTest;

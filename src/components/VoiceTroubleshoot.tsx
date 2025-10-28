// Voice Recognition Troubleshooting Component
import React, { useState, useEffect } from 'react';

interface VoiceTroubleshootProps {
  onClose: () => void;
}

const VoiceTroubleshoot: React.FC<VoiceTroubleshootProps> = ({ onClose }) => {
  const [diagnostics, setDiagnostics] = useState<any>({});
  const [isRunning, setIsRunning] = useState(false);

  const runDiagnostics = () => {
    setIsRunning(true);
    const results: any = {};

    // Check secure context
    results.secureContext = window.isSecureContext || window.location.hostname === 'localhost';
    results.hostname = window.location.hostname;
    results.protocol = window.location.protocol;

    // Check browser support
    results.webkitSupport = 'webkitSpeechRecognition' in window;
    results.speechSupport = 'SpeechRecognition' in window;
    results.hasSupport = results.webkitSupport || results.speechSupport;

    // Check microphone permissions
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => {
          results.microphonePermission = true;
          setDiagnostics({ ...results });
        })
        .catch((error) => {
          results.microphonePermission = false;
          results.microphoneError = error.message;
          setDiagnostics({ ...results });
        });
    } else {
      results.microphonePermission = 'Not supported';
      setDiagnostics({ ...results });
    }

    // Check user agent
    results.userAgent = navigator.userAgent;
    results.isChrome = /Chrome/.test(navigator.userAgent);
    results.isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    results.isFirefox = /Firefox/.test(navigator.userAgent);

    setDiagnostics(results);
    setIsRunning(false);
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const getStatusIcon = (status: boolean | string) => {
    if (status === true) return '✅';
    if (status === false) return '❌';
    return '⚠️';
  };

  const getRecommendations = () => {
    const recommendations = [];

    if (!diagnostics.secureContext) {
      recommendations.push('🔒 Use HTTPS or localhost for speech recognition');
    }

    if (!diagnostics.hasSupport) {
      recommendations.push('🌐 Use Chrome, Safari, or Edge browser');
    }

    if (diagnostics.microphonePermission === false) {
      recommendations.push('🎤 Allow microphone permissions in browser settings');
    }

    if (diagnostics.isFirefox) {
      recommendations.push('🦊 Firefox has limited speech recognition support');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ All checks passed! Voice recognition should work.');
    }

    return recommendations;
  };

  return (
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
        padding: '30px',
        borderRadius: '15px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <h2>🔧 Voice Recognition Diagnostics</h2>
        
        <div style={{ marginBottom: '20px' }}>
          <button
            onClick={runDiagnostics}
            disabled={isRunning}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            {isRunning ? '🔄 Running...' : '🔄 Run Diagnostics'}
          </button>
          
          <button
            onClick={onClose}
            style={{
              background: '#6b7280',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            ❌ Close
          </button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h3>📊 System Checks</h3>
          <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
            <p><strong>Secure Context:</strong> {getStatusIcon(diagnostics.secureContext)} {diagnostics.secureContext ? 'Yes' : 'No'}</p>
            <p><strong>Protocol:</strong> {diagnostics.protocol}</p>
            <p><strong>Hostname:</strong> {diagnostics.hostname}</p>
            <p><strong>Browser Support:</strong> {getStatusIcon(diagnostics.hasSupport)} {diagnostics.hasSupport ? 'Supported' : 'Not Supported'}</p>
            <p><strong>WebKit Support:</strong> {getStatusIcon(diagnostics.webkitSupport)}</p>
            <p><strong>Standard Support:</strong> {getStatusIcon(diagnostics.speechSupport)}</p>
            <p><strong>Microphone Permission:</strong> {getStatusIcon(diagnostics.microphonePermission)} {diagnostics.microphonePermission === true ? 'Granted' : diagnostics.microphonePermission === false ? 'Denied' : diagnostics.microphonePermission}</p>
            {diagnostics.microphoneError && <p style={{ color: 'red' }}><strong>Microphone Error:</strong> {diagnostics.microphoneError}</p>}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h3>🌐 Browser Info</h3>
          <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
            <p><strong>Chrome:</strong> {getStatusIcon(diagnostics.isChrome)}</p>
            <p><strong>Safari:</strong> {getStatusIcon(diagnostics.isSafari)}</p>
            <p><strong>Firefox:</strong> {getStatusIcon(diagnostics.isFirefox)}</p>
            <p><strong>User Agent:</strong> {diagnostics.userAgent}</p>
          </div>
        </div>

        <div>
          <h3>💡 Recommendations</h3>
          <div style={{ background: '#f0f9ff', padding: '15px', borderRadius: '8px' }}>
            {getRecommendations().map((rec, index) => (
              <p key={index} style={{ margin: '5px 0' }}>{rec}</p>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#fef3c7', borderRadius: '8px' }}>
          <h4>🚀 Quick Fixes</h4>
          <ol>
            <li><strong>Chrome/Edge:</strong> Best support for speech recognition</li>
            <li><strong>HTTPS:</strong> Required for production, localhost works for development</li>
            <li><strong>Microphone:</strong> Click "Allow" when browser asks for permission</li>
            <li><strong>Language:</strong> Start with English, then try Hindi</li>
            <li><strong>Refresh:</strong> Try refreshing the page if issues persist</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default VoiceTroubleshoot;

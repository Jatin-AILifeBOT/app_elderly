// Fallback Text Input Component for when voice recognition fails
import React, { useState } from 'react';

interface TextInputFallbackProps {
  onSubmit: (text: string) => void;
  onClose: () => void;
  language: 'en' | 'hi';
}

const TextInputFallback: React.FC<TextInputFallbackProps> = ({ onSubmit, onClose, language }) => {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      onSubmit(text.trim());
      setText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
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
        maxWidth: '500px',
        width: '90%'
      }}>
        <h2>💬 Text Input (Voice Recognition Fallback)</h2>
        
        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#6b7280', marginBottom: '15px' }}>
            Voice recognition is not working. Please type your message instead.
          </p>
          
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={language === 'hi' ? 'अपना संदेश यहाँ टाइप करें...' : 'Type your message here...'}
            style={{
              width: '100%',
              height: '100px',
              padding: '15px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '16px',
              resize: 'vertical',
              fontFamily: 'inherit'
            }}
            autoFocus
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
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
            Cancel
          </button>
          
          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            style={{
              background: text.trim() ? '#22c55e' : '#d1d5db',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: text.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            Send Message
          </button>
        </div>

        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          background: '#f0f9ff', 
          borderRadius: '8px',
          border: '1px solid #0ea5e9'
        }}>
          <h4>💡 Tips:</h4>
          <ul style={{ margin: '10px 0', paddingLeft: '20px' }}>
            <li>Press <strong>Enter</strong> to send quickly</li>
            <li>You can type in {language === 'hi' ? 'Hindi or English' : 'English or Hindi'}</li>
            <li>Try refreshing the page to fix voice recognition</li>
            <li>Use Chrome browser for better voice support</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TextInputFallback;

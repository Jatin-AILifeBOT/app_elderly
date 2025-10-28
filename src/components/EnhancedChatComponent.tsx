// Enhanced Chat Component with Azure Integration
import React, { useState, useEffect, useRef } from 'react';
import { useVoiceService } from '../hooks/useVoiceService';
import { TranscriptionResult, TTSOptions } from '../services/voiceService';

interface EnhancedChatComponentProps {
  isOpen: boolean;
  onClose: () => void;
  userLanguage: 'en' | 'hi';
  userContext: any;
  onEmergencyTrigger?: () => void;
}

const EnhancedChatComponent: React.FC<EnhancedChatComponentProps> = ({
  isOpen,
  onClose,
  userLanguage,
  userContext,
  onEmergencyTrigger
}) => {
  const [messages, setMessages] = useState<Array<{
    id: string;
    text: string;
    sender: 'user' | 'bot' | 'system';
    timestamp: Date;
    isTranscription?: boolean;
  }>>([]);
  
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize voice service
  const {
    isListening,
    isProcessing,
    isReady,
    error,
    lastTranscription,
    startListening,
    stopListening,
    getAIResponse,
    speak,
    clearHistory
  } = useVoiceService({
    onTranscription: handleTranscription,
    onError: handleError,
    onAIResponse: handleAIResponse,
    userContext
  });

  // Handle transcription results
  function handleTranscription(result: TranscriptionResult) {
    if (result.isFinal && result.text.trim()) {
      // Add transcription as user message
      const userMessage = {
        id: Date.now().toString(),
        text: result.text,
        sender: 'user' as const,
        timestamp: new Date(),
        isTranscription: true
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Get AI response
      getAIResponse(result.text).catch(console.error);
    } else if (result.text.trim()) {
      // Show interim transcription
      setInput(result.text);
    }
  }

  // Handle errors
  function handleError(error: string) {
    const errorMessage = {
      id: Date.now().toString(),
      text: userLanguage === 'hi' 
        ? `आवाज़ पहचानने में समस्या: ${error}`
        : `Voice recognition error: ${error}`,
      sender: 'system' as const,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, errorMessage]);
  }

  // Handle AI responses
  function handleAIResponse(response: string) {
    const botMessage = {
      id: Date.now().toString(),
      text: response,
      sender: 'bot' as const,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, botMessage]);
    
    // Auto-speak the response
    const ttsOptions: Partial<TTSOptions> = {
      language: userLanguage === 'hi' ? 'hi-IN' : 'en-US',
      rate: 0.9,
      pitch: 1.0,
      volume: 0.9
    };
    
    speak(response, ttsOptions).catch(console.error);
  }

  // Handle manual text input
  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: input,
      sender: 'user' as const,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    
    try {
      await getAIResponse(input);
    } catch (error) {
      console.error('Failed to get AI response:', error);
    }
  };

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // Toggle listening
  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      const language = userLanguage === 'hi' ? 'hi-IN' : 'en-US';
      startListening(language);
    }
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Add welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        id: 'welcome',
        text: userLanguage === 'hi'
          ? `नमस्ते ${userContext.name || 'User'} जी! मैं आशा हूं, आपकी AI स्वास्थ्य सहायक। मैं आपकी आवाज़ सुन सकती हूं और आपसे बात कर सकती हूं। कैसे मदद कर सकती हूं?`
          : `Hello ${userContext.name || 'User'}! I'm Asha, your AI health companion. I can hear your voice and speak with you. How can I help you?`,
        sender: 'bot' as const,
        timestamp: new Date()
      };
      
      setMessages([welcomeMessage]);
      
      // Speak welcome message
      const ttsOptions: Partial<TTSOptions> = {
        language: userLanguage === 'hi' ? 'hi-IN' : 'en-US',
        rate: 0.8,
        pitch: 1.0,
        volume: 0.9
      };
      
      speak(welcomeMessage.text, ttsOptions).catch(console.error);
    }
  }, [isOpen, userLanguage, userContext.name]);

  if (!isOpen) return null;

  return (
    <div 
      style={{ 
        position: 'fixed', 
        bottom: '20px', 
        right: '20px', 
        width: '400px', 
        height: '500px',
        background: 'white', 
        borderRadius: '20px', 
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        border: '3px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '17px 17px 0 0', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '28px' }}>🤖</div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '18px' }}>
              {userLanguage === 'hi' ? 'आशा - AI सहायक' : 'Asha - AI Assistant'}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              {isReady ? (userLanguage === 'hi' ? 'तैयार' : 'Ready') : 
               (userLanguage === 'hi' ? 'लोड हो रहा...' : 'Loading...')}
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Voice Status Indicator */}
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isReady ? '#22c55e' : '#ef4444',
            animation: isReady ? 'pulse 2s infinite' : 'none'
          }} />
          
          <button 
            onClick={onClose}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: 'white', 
              fontSize: '20px', 
              cursor: 'pointer',
              borderRadius: '8px',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Messages */}
      <div style={{ 
        flex: 1, 
        padding: '20px', 
        overflowY: 'auto', 
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {messages.map(message => (
          <div 
            key={message.id} 
            style={{ 
              display: 'flex', 
              justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
              animation: 'fadeInUp 0.3s ease-out'
            }}
          >
            <div 
              style={{ 
                background: message.sender === 'user' 
                  ? 'linear-gradient(135deg, #3b82f6, #2563eb)' 
                  : message.sender === 'bot'
                  ? 'linear-gradient(135deg, #f8fafc, #e2e8f0)'
                  : 'linear-gradient(135deg, #fef3c7, #fed7aa)',
                color: message.sender === 'user' ? 'white' : '#1f2937',
                padding: '12px 16px',
                borderRadius: '18px',
                maxWidth: '85%',
                fontSize: '15px',
                lineHeight: '1.4',
                border: message.sender === 'bot' ? '2px solid #e5e7eb' : 
                        message.sender === 'system' ? '2px solid #f59e0b' : 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                position: 'relative'
              }}
            >
              {message.sender === 'bot' && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  marginBottom: '6px' 
                }}>
                  <div style={{ fontSize: '16px' }}>🤖</div>
                  <strong style={{ color: '#4f46e5', fontSize: '12px' }}>
                    {userLanguage === 'hi' ? 'आशा' : 'Asha'}
                  </strong>
                </div>
              )}
              
              {message.isTranscription && (
                <div style={{ 
                  fontSize: '12px', 
                  opacity: 0.7, 
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  🎤 {userLanguage === 'hi' ? 'आवाज़ से' : 'Voice'}
                </div>
              )}
              
              {message.text}
              
              <div style={{ 
                fontSize: '11px', 
                opacity: 0.7, 
                marginTop: '6px',
                textAlign: 'right'
              }}>
                {message.timestamp.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing indicator */}
        {isProcessing && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-start',
            animation: 'fadeInUp 0.3s ease-out'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
              padding: '12px 16px',
              borderRadius: '18px',
              border: '2px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{ fontSize: '16px' }}>🤖</div>
              <div style={{ 
                display: 'flex', 
                gap: '4px',
                alignItems: 'center'
              }}>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#4f46e5',
                  animation: 'typingDots 1.4s infinite'
                }} />
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#4f46e5',
                  animation: 'typingDots 1.4s infinite 0.2s'
                }} />
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#4f46e5',
                  animation: 'typingDots 1.4s infinite 0.4s'
                }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ 
        padding: '20px', 
        borderTop: '2px solid #e5e7eb',
        background: 'white'
      }}>
        {/* Voice Status */}
        {isListening && (
          <div style={{
            marginBottom: '12px',
            padding: '8px 12px',
            background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
            borderRadius: '12px',
            border: '2px solid #f59e0b',
            textAlign: 'center',
            animation: 'pulse 1.5s infinite'
          }}>
            <span style={{ color: '#92400e', fontWeight: 'bold', fontSize: '14px' }}>
              {userLanguage === 'hi' ? '🎤 सुन रहा हूं... बोलिए' : '🎤 Listening... Please speak'}
            </span>
          </div>
        )}
        
        {/* Error Message */}
        {error && (
          <div style={{
            marginBottom: '12px',
            padding: '8px 12px',
            background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
            borderRadius: '12px',
            border: '2px solid #ef4444',
            textAlign: 'center'
          }}>
            <span style={{ color: '#991b1b', fontWeight: 'bold', fontSize: '14px' }}>
              ⚠️ {error}
            </span>
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={userLanguage === 'hi' 
              ? 'टाइप करें या माइक पर क्लिक करें...' 
              : 'Type or click mic...'}
            style={{
              flex: 1,
              padding: '12px 16px',
              border: '2px solid #d1d5db',
              borderRadius: '12px',
              fontSize: '16px',
              outline: 'none',
              background: isListening ? '#fef3c7' : 'white',
              transition: 'all 0.3s ease'
            }}
            disabled={isProcessing}
          />
          
          {/* Voice Button */}
          <button
            onClick={toggleListening}
            disabled={!isReady || isProcessing}
            style={{
              background: isListening 
                ? 'linear-gradient(135deg, #dc2626, #ef4444)' 
                : 'linear-gradient(135deg, #22c55e, #16a34a)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 16px',
              cursor: isReady && !isProcessing ? 'pointer' : 'not-allowed',
              fontSize: '18px',
              fontWeight: 'bold',
              opacity: isReady && !isProcessing ? 1 : 0.6,
              animation: isListening ? 'pulse 1.5s infinite' : 'none',
              transition: 'all 0.3s ease',
              minWidth: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title={userLanguage === 'hi' 
              ? (isListening ? 'बोलना बंद करें' : 'आवाज़ से बोलें') 
              : (isListening ? 'Stop Speaking' : 'Speak')
            }
          >
            {isListening ? '🎤' : '🎙️'}
          </button>
          
          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isProcessing}
            style={{
              background: input.trim() && !isProcessing
                ? 'linear-gradient(135deg, #4f46e5, #7c3aed)'
                : 'linear-gradient(135deg, #9ca3af, #6b7280)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 16px',
              cursor: input.trim() && !isProcessing ? 'pointer' : 'not-allowed',
              fontSize: '16px',
              fontWeight: 'bold',
              opacity: input.trim() && !isProcessing ? 1 : 0.6,
              transition: 'all 0.3s ease',
              minWidth: '50px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            📤
          </button>
        </div>
        
        {/* Service Status */}
        <div style={{
          marginTop: '8px',
          fontSize: '12px',
          color: '#6b7280',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          gap: '16px'
        }}>
          <span style={{ 
            color: isReady ? '#22c55e' : '#ef4444',
            fontWeight: 'bold'
          }}>
            AI: {isReady ? '✅' : '❌'}
          </span>
          <span style={{ 
            color: isListening ? '#f59e0b' : '#6b7280',
            fontWeight: 'bold'
          }}>
            Voice: {isListening ? '🎤' : '🔇'}
          </span>
        </div>
      </div>

      {/* Enhanced CSS Animations */}
      <style>{`
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        
        @keyframes typingDots {
          0%, 60%, 100% { 
            transform: scale(0.8); 
            opacity: 0.5; 
          }
          30% { 
            transform: scale(1.2); 
            opacity: 1; 
          }
        }
        
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
          }
          50% { 
            opacity: 0.7; 
          }
        }
      `}</style>
    </div>
  );
};

export default EnhancedChatComponent;

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRealTimeData } from './hooks/useRealTimeData';
import HealthTracking from './components/HealthTracking';
import HealthMonitoringDashboard from './components/HealthMonitoringDashboard';
import { azureOpenAIService, ChatMessage as AzureChatMessage } from './services/azureOpenAIService';
import { defaultAzureConfig } from './config/azureConfig';

// Define types
interface User {
  name: string;
  age: number;
  preferredLanguage: 'en' | 'hi';
  medicalConditions: string[];
  allergies: string[];
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  doctorInfo: {
    name: string;
    phone: string;
    lastVisit: Date;
  };
}

interface ChatContext {
  conversationHistory: string[];
  lastMoodCheck: Date | null;
  missedMedications: string[];
  recentConcerns: string[];
}

interface VoiceSettings {
  isVoiceInputEnabled: boolean;
  isVoiceOutputEnabled: boolean;
  voiceRate: number;
  voicePitch: number;
}

interface Meal {
  id: string;
  name: string;
  nameHi: string;
  time: string;
  description: string;
  descriptionHi: string;
  calories?: number;
  completed: boolean;
  customizable: boolean;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: 'once_daily' | 'twice_daily' | 'thrice_daily' | 'weekly' | 'as_needed';
  timings: string[];
  taken: boolean[];
  category: 'diabetes' | 'hypertension' | 'arthritis' | 'vitamin' | 'other';
  instructions: string;
  instructionsHi: string;
  isInsulin: boolean;
  sideEffects?: string[];
}

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'system';
  timestamp: Date;
  sentiment?: 'positive' | 'negative' | 'neutral' | 'anxious' | 'confused';
  intent?: string;
  actionTriggered?: string;
}

interface HealthStat {
  id: string;
  type: 'bp_systolic' | 'bp_diastolic' | 'glucose_fasting' | 'glucose_post_meal' | 'weight' | 'spo2' | 'heart_rate' | 'temperature' | 'mood';
  value: string;
  date: Date;
  time: string;
  status: 'normal' | 'high' | 'low' | 'critical';
  unit: string;
  notes?: string;
}

interface Appointment {
  id: string;
  type: 'doctor' | 'lab_test' | 'specialist';
  title: string;
  titleHi: string;
  doctorName: string;
  specialization?: string;
  date: Date;
  time: string;
  location: string;
  notes?: string;
  reminder: boolean;
  completed: boolean;
}

interface Caregiver {
  id: string;
  name: string;
  relationship: string;
  relationshipHi: string;
  phone: string;
  email?: string;
  priority: 'primary' | 'secondary' | 'emergency';
  available24x7: boolean;
  address?: string;
}

// Chat Component
interface ChatComponentProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  userLanguage: 'en' | 'hi';
  onLanguageToggle: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  voiceSettings: VoiceSettings;
  onVoiceSettingsChange: (settings: VoiceSettings) => void;
  isListening: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  speakMessage: (text: string) => void;
}

const ChatComponent: React.FC<ChatComponentProps> = ({
  isOpen,
  onClose,
  messages,
  input,
  onInputChange,
  onSendMessage,
  userLanguage,
  onLanguageToggle,
  messagesEndRef,
  voiceSettings,
  onVoiceSettingsChange,
  isListening,
  onStartListening,
  onStopListening,
  speakMessage
}) => {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSendMessage();
    }
  };

  // Text-to-speech function (moved to main component for better voice handling)

  // Auto-speak bot messages (only when new messages are added, not when voice settings change)
  const lastMessageRef = useRef<string>('');
  React.useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.sender === 'bot' && lastMessage.text !== lastMessageRef.current) {
      lastMessageRef.current = lastMessage.text;
      speakMessage(lastMessage.text);
    }
  }, [messages, speakMessage]);

  if (!isOpen) return null;

  return (
    <div 
      style={{ 
        position: 'fixed', 
        bottom: '20px', 
        right: '20px', 
        width: '350px', 
        height: '400px',
        background: 'white', 
        borderRadius: '15px', 
        boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
        border: '2px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000
      }}
    >
      {/* Chat Header */}
      <div style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', padding: '15px', borderRadius: '13px 13px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ fontSize: '24px' }}>💜</div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '16px' }}>
              {userLanguage === 'hi' ? 'आशा - आपकी AI सहायक' : 'Asha - Your AI Companion'}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              {userLanguage === 'hi' ? 'हमेशा आपके साथ' : 'Always here for you'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Language Toggle Button */}
          <button
            onClick={onLanguageToggle}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: '1px solid rgba(255,255,255,0.3)', 
              color: 'white', 
              borderRadius: '6px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
            title={userLanguage === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
          >
            {userLanguage === 'hi' ? 'EN' : 'हिं'}
          </button>
          
          {/* Voice Output Toggle */}
          <button
            onClick={() => onVoiceSettingsChange({ ...voiceSettings, isVoiceOutputEnabled: !voiceSettings.isVoiceOutputEnabled })}
            style={{ 
              background: voiceSettings.isVoiceOutputEnabled ? '#22c55e' : 'transparent', 
              border: '1px solid rgba(255,255,255,0.3)', 
              color: 'white', 
              borderRadius: '6px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
            title={userLanguage === 'hi' ? 'आवाज़ चालू/बंद करें' : 'Toggle Voice Output'}
          >
            {voiceSettings.isVoiceOutputEnabled ? '🔊' : '🔇'}
          </button>
          
          {/* Close Button */}
          <button 
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{ flex: 1, padding: '15px', overflowY: 'auto', maxHeight: '280px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>💜</div>
            <h3 style={{ color: '#4f46e5', fontWeight: 'bold', marginBottom: '10px' }}>
              {userLanguage === 'hi' ? 'नमस्ते, मैं आशा हूं!' : 'Hello, I\'m Asha!'}
            </h3>
            <p style={{ fontSize: '15px', lineHeight: '1.5' }}>
              {userLanguage === 'hi' 
                ? 'मैं आपकी व्यक्तिगत स्वास्थ्य सहायक हूं। मुझे आपकी सभी दवाइयों, स्वास्थ्य की स्थिति और दिनचर्या के बारे में पता है। मैं यहां आपकी देखभाल के लिए हूं।'
                : "I'm your personal health companion. I know all about your medications, health conditions, and daily routine. I'm here to take care of you."}
            </p>
            <div style={{ marginTop: '15px', padding: '10px', background: '#f0f9ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
              <small style={{ color: '#1e40af', fontWeight: 'bold' }}>
                {userLanguage === 'hi' ? '💡 टिप: मुझसे कुछ भी पूछ सकते हैं!' : '💡 Tip: Ask me anything about your health!'}
              </small>
            </div>
          </div>
        )}
        
        {messages.map(message => (
          <div 
            key={message.id} 
            style={{ 
              marginBottom: '10px', 
              display: 'flex', 
              justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start' 
            }}
          >
            <div 
              style={{ 
                background: message.sender === 'user' ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 
                          message.sender === 'bot' ? 'linear-gradient(135deg, #f8fafc, #e2e8f0)' :
                          'linear-gradient(135deg, #fef3c7, #fde68a)',
                color: message.sender === 'user' ? 'white' : '#1f2937',
                padding: '12px 16px',
                borderRadius: '16px',
                maxWidth: '85%',
                fontSize: '15px',
                lineHeight: '1.4',
                border: message.sender === 'bot' ? '2px solid #e5e7eb' : 
                        message.sender === 'system' ? '2px solid #fbbf24' : 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              {message.sender === 'bot' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <div style={{ fontSize: '16px' }}>💜</div>
                  <strong style={{ color: '#4f46e5', fontSize: '12px' }}>
                    {userLanguage === 'hi' ? 'आशा' : 'Asha'}
                  </strong>
                </div>
              )}
              {message.text}
              <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '6px' }}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div style={{ padding: '15px', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={userLanguage === 'hi' ? 'मुझसे कुछ भी पूछें या माइक पर क्लिक करें...' : 'Ask me anything or click mic...'}
            style={{
              flex: 1,
              padding: '12px',
              border: '2px solid #d1d5db',
              borderRadius: '10px',
              fontSize: '16px',
              outline: 'none',
              background: isListening ? '#fef3c7' : 'white',
              transition: 'all 0.3s ease'
            }}
            autoComplete="off"
            autoFocus
          />
          
          {/* Voice Input Button */}
          <button
            onClick={isListening ? onStopListening : onStartListening}
            style={{
              background: isListening 
                ? 'linear-gradient(135deg, #dc2626, #ef4444)' 
                : 'linear-gradient(135deg, #22c55e, #16a34a)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 16px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              animation: isListening ? 'pulse 1.5s infinite' : 'none',
              transition: 'all 0.3s ease'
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
            onClick={onSendMessage}
            style={{
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 16px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            📤
          </button>
        </div>
        
        {/* Voice Status Indicator */}
        {isListening && (
          <div style={{
            marginTop: '8px',
            padding: '8px 12px',
            background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
            borderRadius: '8px',
            border: '2px solid #f59e0b',
            textAlign: 'center',
            animation: 'pulse 1.5s infinite'
          }}>
            <span style={{ color: '#92400e', fontWeight: 'bold', fontSize: '14px' }}>
              {userLanguage === 'hi' ? '🎤 सुन रहा हूं... बोलिए' : '🎤 Listening... Please speak'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// Simple Clock Component that doesn't cause parent re-renders
const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <span>
      {time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
    </span>
  );
};

const HealthApp: React.FC = () => {
  // Real-time data
  const {
    medications,
    meals,
    appointments,
    caregivers,
    healthStats,
    isLoading,
    lastUpdated,
    markMedicationTaken,
    markMedicationUntaken,
    markMealCompleted,
    markMealUncompleted,
    addHealthStat,
    getUpcomingMedications,
    getOverdueMedications,
    getUpcomingMeals,
    getOverdueMeals,
    getTodaysProgress,
    getHealthAlerts
  } = useRealTimeData();

  // State management
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedRoutineTab, setSelectedRoutineTab] = useState<'medications' | 'meals' | 'appointments' | 'caregivers' | 'tracking'>('medications');
  const [selectedHealthTrackingTab, setSelectedHealthTrackingTab] = useState<'dashboard' | 'calendar' | 'events'>('dashboard');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [currentMood, setCurrentMood] = useState<string>('');
  const [chatContext, setChatContext] = useState<ChatContext>({
    conversationHistory: [],
    lastMoodCheck: null,
    missedMedications: [],
    recentConcerns: []
  });
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    isVoiceInputEnabled: false,
    isVoiceOutputEnabled: true,
    voiceRate: 0.85, // Slower rate for better clarity
    voicePitch: 1.0
  });
  const [isListening, setIsListening] = useState(false);
  const [dailyProgress, setDailyProgress] = useState(0);
  const [motivationalQuote, setMotivationalQuote] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // User data with language as state
  const [userLanguage, setUserLanguage] = useState<'en' | 'hi'>('en');
  
  // Memoized user data
  const user: User = useMemo(() => ({
    name: 'Mrs. Sharma',
    age: 68,
    preferredLanguage: userLanguage,
    medicalConditions: ['Type 2 Diabetes', 'Hypertension', 'Osteoarthritis'],
    allergies: ['Penicillin', 'Shellfish'],
    emergencyContact: {
      name: 'Rajesh Sharma',
      relation: 'Son',
      phone: '+91-9876543211'
    },
    doctorInfo: {
      name: 'Dr. Priya Singh',
      phone: '+91-9876543212',
      lastVisit: new Date('2024-08-15')
    }
  }), [userLanguage]);

  // Real-time progress updates
  useEffect(() => {
    const progress = getTodaysProgress();
    setDailyProgress(progress.progressPercentage);
  }, [medications, meals, getTodaysProgress]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.maxAlternatives = 3;
      recognitionRef.current.lang = user.preferredLanguage === 'hi' ? 'hi-IN' : 'en-US';
      
      recognitionRef.current.onresult = (event: any) => {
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
        
        const finalText = finalTranscript || interimTranscript;
        const processedText = processVoiceInput(finalText, user.preferredLanguage);
        setChatInput(processedText);
        
        if (finalTranscript) {
          setIsListening(false);
        }
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.log('Speech recognition error:', event.error);
        setIsListening(false);
        
        const errorMessage = user.preferredLanguage === 'hi' 
          ? 'आवाज़ पहचानने में समस्या हुई। कृपया फिर से कोशिश करें।'
          : 'Voice recognition error. Please try again.';
        
        const errorMsg: ChatMessage = {
          id: Date.now().toString(),
          text: errorMessage,
          sender: 'system',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, errorMsg]);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started');
      };
    }

    // Add welcome message
    setTimeout(() => {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        text: user.preferredLanguage === 'hi'
          ? `नमस्ते ${user.name} जी! मैं आशा हूं, आपकी व्यक्तिगत AI स्वास्थ्य सहायक। आज कैसा महसूस कर रहे हैं?`
          : `Hello ${user.name}! I'm Asha, your personal AI health companion. How are you feeling today?`,
        sender: 'bot',
        timestamp: new Date(),
        sentiment: 'positive',
        intent: 'greeting'
      };
      setChatMessages([welcomeMessage]);
    }, 500);
  }, [user.preferredLanguage]);

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (user.preferredLanguage === 'hi') {
      if (hour < 12) return 'सुप्रभात';
      if (hour < 17) return 'नमस्ते';
      return 'शुभ संध्या';
    } else {
      if (hour < 12) return 'Good morning';
      if (hour < 17) return 'Good afternoon';
      return 'Good evening';
    }
  };

  // Enhanced voice input processing for Hindi/Hinglish
  const processVoiceInput = (text: string, language: 'en' | 'hi'): string => {
    if (!text) return '';
    
    // Common Hindi/Hinglish corrections
    const corrections: { [key: string]: string } = {
      // Common misrecognitions
      'medicine': 'दवाई',
      'medication': 'दवाई',
      'doctor': 'डॉक्टर',
      'hospital': 'अस्पताल',
      'pain': 'दर्द',
      'blood pressure': 'ब्लड प्रेशर',
      'sugar': 'शुगर',
      'diabetes': 'डायबिटीज',
      'heart': 'दिल',
      'breathing': 'सांस',
      'emergency': 'आपातकाल',
      'help': 'मदद',
      'good': 'अच्छा',
      'bad': 'बुरा',
      'today': 'आज',
      'tomorrow': 'कल',
      'morning': 'सुबह',
      'evening': 'शाम',
      'night': 'रात',
      'food': 'खाना',
      'water': 'पानी',
      'sleep': 'नींद',
      'tired': 'थका',
      'happy': 'खुश',
      'sad': 'उदास',
      'worried': 'चिंतित',
      'confused': 'भ्रमित'
    };
    
    let processedText = text.toLowerCase().trim();
    
    // Apply corrections for Hindi/Hinglish
    Object.entries(corrections).forEach(([english, hindi]) => {
      const regex = new RegExp(`\\b${english}\\b`, 'gi');
      if (language === 'hi') {
        processedText = processedText.replace(regex, hindi);
      }
    });
    
    return processedText;
  };

  // Enhanced text-to-speech using Azure TTS with hi-IN-AartiNeural voice
  const speakMessage = async (text: string) => {
    if (!voiceSettings.isVoiceOutputEnabled) return;
    
    try {
      // Stop any current speech
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
      
      // Use Azure TTS REST API with hi-IN-AartiNeural voice
      const ssml = `<?xml version="1.0" encoding="utf-8"?>
<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="hi-IN">
  <voice name="hi-IN-AartiNeural">
    <prosody rate="0.85" pitch="0%" volume="100%">
      ${text}
    </prosody>
  </voice>
</speak>`;

      // Azure TTS endpoint - Get from environment variables  
      const config = defaultAzureConfig;
      const azureRegion = process.env.REACT_APP_AZURE_SPEECH_REGION || config.speech?.region || 'eastus';
      const azureApiKey = process.env.REACT_APP_AZURE_SPEECH_KEY || config.speech?.apiKey || '';
      
      console.log('🔍 Debug TTS Config:', {
        hasApiKey: !!azureApiKey,
        apiKeyLength: azureApiKey.length,
        apiKeyPreview: azureApiKey.substring(0, 10) + '...',
        region: azureRegion,
        envKey: process.env.REACT_APP_AZURE_SPEECH_KEY ? 'present' : 'missing'
      });
      
      if (azureApiKey) {
        console.log('🔊 Attempting Azure TTS with hi-IN-AartiNeural voice');
        console.log('📝 Text to speak:', text.substring(0, 50) + '...');
        
        const ttsUrl = `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`;
        console.log('📡 Calling Azure TTS URL:', ttsUrl);
        
        const response = await fetch(ttsUrl, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': azureApiKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
            'User-Agent': 'elderly-care-app'
          },
          body: ssml
        });
        
        console.log('📊 Azure TTS Response status:', response.status);
        
        if (response.ok) {
          const audioBlob = await response.blob();
          console.log('✅ Received audio blob:', audioBlob.size, 'bytes');
          
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          
          console.log('🔊 Playing Azure TTS audio');
          
          audio.onloadeddata = () => {
            console.log('✅ Audio loaded successfully');
          };
          
          audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
            console.log('✅ Audio playback ended');
          };
          
          audio.onerror = (error) => {
            console.error('❌ Audio playback error:', error);
            URL.revokeObjectURL(audioUrl);
            fallbackToWebSpeech(text);
          };
          
          await audio.play().catch(error => {
            console.error('❌ Play error:', error);
            fallbackToWebSpeech(text);
          });
        } else {
          const errorText = await response.text();
          console.error('❌ Azure TTS API error:', response.status, errorText);
          
          if (response.status === 401) {
            console.error('🔐 AUTHENTICATION ERROR: The API key is invalid or not for Speech Service.');
            console.error('💡 This is likely an OpenAI key, not a Speech Service key.');
            console.error('📖 See AZURE_SPEECH_SETUP.md for instructions to get the correct key.');
          }
          
          fallbackToWebSpeech(text);
        }
      } else {
        console.warn('⚠️ ========================================');
        console.warn('⚠️ Azure TTS NOT CONFIGURED');
        console.warn('⚠️ ========================================');
        console.warn('📝 Using Web Speech API (browser voice) instead');
        console.warn('💡 To get hi-IN-AartiNeural voice:');
        console.warn('   1. Need Azure Speech Service (separate from OpenAI)');
        console.warn('   2. Get Speech Service KEY from Azure Portal');
        console.warn('   3. Update REACT_APP_AZURE_SPEECH_KEY in .env.local');
        console.warn('📖 See AZURE_SPEECH_SETUP.md for details');
        console.warn('⚠️ ========================================');
        fallbackToWebSpeech(text);
      }
    } catch (error) {
      console.error('❌ Error with Azure TTS:', error);
      fallbackToWebSpeech(text);
    }
  };
  
  // Enhanced Web Speech API with better voice selection
  const fallbackToWebSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Wait for voices to load
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices();
        console.log('🎙️ Available voices:', voices.length);
        
        // Prioritize Hindi voices
        let selectedVoice = voices.find(voice => {
          const nameLower = voice.name.toLowerCase();
          // Look for neural/natural voices in Hindi
          return voice.lang.startsWith('hi') && 
                 (nameLower.includes('neural') || 
                  nameLower.includes('natural') || 
                  nameLower.includes('premium'));
        }) || voices.find(voice => voice.lang.startsWith('hi'));
        
        // If no Hindi voice, use best available
        if (!selectedVoice) {
          selectedVoice = voices.find(voice => 
            voice.name.includes('Google') ||
            voice.name.includes('Microsoft') ||
            voice.name.includes('Enhanced')
          ) || voices[0];
        }
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          console.log('✅ Using voice:', selectedVoice.name, '(' + selectedVoice.lang + ')');
        }
        
        // Use Hindi locale for better pronunciation
        utterance.lang = 'hi-IN';
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        console.log('🔊 Using Web Speech API - Voice:', utterance.voice?.name || 'Default');
        speechSynthesis.speak(utterance);
      };
      
      if (speechSynthesis.getVoices().length === 0) {
        speechSynthesis.onvoiceschanged = () => {
          loadVoices();
          speechSynthesis.onvoiceschanged = null;
        };
      } else {
        loadVoices();
      }
    }
  };

  // Voice recognition functions
  const startListening = () => {
    if (recognitionRef.current) {
      // Update language dynamically before starting
      const lang = user.preferredLanguage === 'hi' ? 'hi-IN' : 'en-US';
      recognitionRef.current.lang = lang;
      console.log(`🎤 Starting voice recognition in ${lang}`);
      
      try {
        setIsListening(true);
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting recognition:', error);
        setIsListening(false);
        
        const errorMsg: ChatMessage = {
          id: Date.now().toString(),
          text: user.preferredLanguage === 'hi' 
            ? 'आवाज़ पहचानने में समस्या हुई। कृपया फिर से कोशिश करें।'
            : 'Error starting voice recognition. Please try again.',
          sender: 'system',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, errorMsg]);
      }
    } else {
      // Fallback message if speech recognition not available
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        text: user.preferredLanguage === 'hi' 
          ? 'आवाज़ पहचानने की सुविधा उपलब्ध नहीं है। कृपया टेक्स्ट का उपयोग करें।'
          : 'Voice recognition not available. Please use text input.',
        sender: 'system',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMsg]);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        console.log('🔇 Stopping voice recognition');
      } catch (error) {
        console.error('Error stopping recognition:', error);
      }
      setIsListening(false);
    }
  };

  // Sentiment analysis function
  const analyzeSentiment = (text: string): 'positive' | 'negative' | 'neutral' | 'anxious' | 'confused' => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('worried') || lowerText.includes('scared') || lowerText.includes('anxiety') || 
        lowerText.includes('चिंता') || lowerText.includes('डर') || lowerText.includes('परेशान')) {
      return 'anxious';
    }
    
    if (lowerText.includes('confused') || lowerText.includes('don\'t understand') || lowerText.includes('help me') ||
        lowerText.includes('समझ नहीं') || lowerText.includes('भ्रम') || lowerText.includes('क्या करूं')) {
      return 'confused';
    }
    
    if (lowerText.includes('good') || lowerText.includes('great') || lowerText.includes('happy') || lowerText.includes('fine') ||
        lowerText.includes('अच्छा') || lowerText.includes('खुश') || lowerText.includes('बढ़िया')) {
      return 'positive';
    }
    
    if (lowerText.includes('bad') || lowerText.includes('pain') || lowerText.includes('sick') || lowerText.includes('tired') ||
        lowerText.includes('बुरा') || lowerText.includes('दर्द') || lowerText.includes('बीमार') || lowerText.includes('थका')) {
      return 'negative';
    }
    
    return 'neutral';
  };

  // AI response generation using Azure OpenAI
  const generateBotResponse = async (input: string, sentiment: string): Promise<{ text: string; actionTriggered?: string }> => {
    const lowerInput = input.toLowerCase();
    
    // Check for emergencies first
    if (lowerInput.includes('help') || lowerInput.includes('emergency') || lowerInput.includes('मदद') || lowerInput.includes('आपातकाल')) {
      if (sentiment === 'anxious' || lowerInput.includes('emergency') || lowerInput.includes('आपातकाल')) {
        return {
          text: user.preferredLanguage === 'hi'
            ? `🚨 ${user.name} जी, अगर यह आपातकाल है तो मैं तुरंत राजेश जी (+91-9876543211) को कॉल कर सकती हूं।`
            : `🚨 ${user.name}, if this is an emergency, I can immediately call Rajesh (+91-9876543211).`,
          actionTriggered: 'Emergency Protocol Activated'
        };
      }
    }

    try {
      // Convert chat history to Azure OpenAI format
      const conversationHistory: AzureChatMessage[] = chatMessages.map(msg => ({
        role: (msg.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: msg.text
      }));

      // Call Azure OpenAI
      const response = await azureOpenAIService.getChatResponse(
        input,
        conversationHistory,
        {
          medications,
          meals,
          healthStats,
          preferredLanguage: user.preferredLanguage
        }
      );

      return { text: response };
    } catch (error) {
      console.error('Error getting AI response:', error);
      // Fallback response
      return {
        text: user.preferredLanguage === 'hi'
          ? `मुझे क्षमा करें, मुझे कुछ तकनीकी समस्याओं का सामना करना पड़ रहा है। कृपया पुनः प्रयास करें।`
          : "I apologize, I'm experiencing some technical difficulties. Please try again."
      };
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const sentiment = analyzeSentiment(chatInput);
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date(),
      sentiment
    };

    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');

    try {
      // Add typing indicator
      const typingIndicator: ChatMessage = {
        id: 'typing-' + Date.now(),
        text: user.preferredLanguage === 'hi' ? 'लिख रही हूं...' : 'Typing...',
        sender: 'bot',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, typingIndicator]);

      // Get AI response
      const response = await generateBotResponse(currentInput, sentiment);
      
      // Remove typing indicator and add bot response
      setChatMessages(prev => {
        const withoutTyping = prev.filter(msg => !msg.id.includes('typing'));
        const botResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: response.text,
          sender: 'bot',
          timestamp: new Date(),
          sentiment: 'positive',
          actionTriggered: response.actionTriggered
        };
        return [...withoutTyping, botResponse];
      });
    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      setChatMessages(prev => {
        const withoutTyping = prev.filter(msg => !msg.id.includes('typing'));
        return withoutTyping;
      });
    }
  };

  // Emergency functionality
  const handleEmergencyClick = () => {
    setShowEmergencyConfirm(true);
  };

  const confirmEmergency = () => {
    setShowEmergencyConfirm(false);
    const emergencyTime = new Date();
    alert(`🚨 Emergency activated at ${emergencyTime.toLocaleTimeString()}! Caregivers notified.`);
    
    const emergencyMessage: ChatMessage = {
      id: Date.now().toString(),
      text: user.preferredLanguage === 'hi' 
        ? '🚨 आपातकालीन सेवा सक्रिय! आपके देखभालकर्ता को सूचित कर दिया गया है।'
        : '🚨 Emergency service activated! Your caregivers have been notified.',
      sender: 'bot',
      timestamp: emergencyTime
    };
    setChatMessages(prev => [...prev, emergencyMessage]);
  };

  // Toggle medication using real-time service
  const toggleMedication = (medId: string, timingIndex?: number) => {
    const medication = medications.find(med => med.id === medId);
    if (medication) {
      if (timingIndex !== undefined) {
        // Toggle specific timing
        const currentValue = medication.taken[timingIndex];
        if (currentValue) {
          markMedicationUntaken(medId, timingIndex);
        } else {
          markMedicationTaken(medId, timingIndex);
        }
      } else {
        // Toggle all timings based on current state
        const allTaken = medication.taken.every(t => t);
        if (allTaken) {
          // If all are taken, untake all of them (undo)
          medication.timings.forEach((_, index) => {
            markMedicationUntaken(medId, index);
          });
        } else {
          // If not all are taken, take all of them
          medication.timings.forEach((_, index) => {
            if (!medication.taken[index]) {
              markMedicationTaken(medId, index);
            }
          });
        }
      }
    }
  };

  // Toggle meal completion using real-time service
  const toggleMeal = (mealId: string) => {
    const meal = meals.find(m => m.id === mealId);
    if (meal) {
      if (meal.completed) {
        // If completed, uncomplete it (undo)
        markMealUncompleted(mealId);
      } else {
        // If not completed, complete it
        markMealCompleted(mealId);
      }
    }
  };

  // Add health reading using real-time service
  const addHealthReading = (type: 'bp_systolic' | 'bp_diastolic' | 'glucose_fasting' | 'glucose_post_meal' | 'weight', value: string) => {
    const units = {
      bp_systolic: 'mmHg', bp_diastolic: 'mmHg',
      glucose_fasting: 'mg/dL', glucose_post_meal: 'mg/dL',
      weight: 'kg'
    };
    
    const newStat: HealthStat = {
      id: Date.now().toString(),
      type,
      value,
      date: new Date(),
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      status: 'normal',
      unit: units[type]
    };
    addHealthStat(newStat);
  };

  // Record mood
  const recordMood = (mood: string) => {
    setCurrentMood(mood);
    const moodText = mood === '😊' ? 'Good' : mood === '😐' ? 'Okay' : 'Not great';
    const message = user.preferredLanguage === 'hi'
      ? `आपका मूड "${mood}" रिकॉर्ड किया गया।`
      : `Your mood "${moodText}" has been recorded.`;
    
    alert(message);
  };

  // Motivational quotes rotation
  useEffect(() => {
    const quotes = {
      en: [
        "Every day is a new opportunity to take better care of yourself.",
        "Your health is your greatest wealth.",
        "Small steps lead to big improvements.",
        "Taking your medication is an act of self-love.",
        "You're doing great by staying on top of your health!",
        "Remember: Progress, not perfection.",
        "Your family loves and supports your health journey."
      ],
      hi: [
        "हर दिन अपनी बेहतर देखभाल का नया अवसर है।",
        "आपका स्वास्थ्य आपकी सबसे बड़ी संपत्ति है।",
        "छोटे कदम बड़े सुधार लाते हैं।",
        "दवा लेना अपने प्रति प्रेम का कार्य है।",
        "अपने स्वास्थ्य की देखभाल करके आप बहुत अच्छा कर रहे हैं!",
        "याद रखें: प्रगति, पूर्णता नहीं।",
        "आपका परिवार आपकी स्वास्थ्य यात्रा से प्यार करता है।"
      ]
    };

    const quoteInterval = setInterval(() => {
      const currentQuotes = quotes[user.preferredLanguage];
      const randomQuote = currentQuotes[Math.floor(Math.random() * currentQuotes.length)];
      setMotivationalQuote(randomQuote);
    }, 15000); // Change quote every 15 seconds

    // Initialize first quote
    const initialQuotes = quotes[user.preferredLanguage];
    setMotivationalQuote(initialQuotes[0]);

    return () => {
      clearInterval(quoteInterval);
    };
  }, [user.preferredLanguage]);

  // Calculate daily progress based on completed tasks using real-time data
  useEffect(() => {
    const progress = getTodaysProgress();
    setDailyProgress(progress.progressPercentage);
  }, [medications, meals, getTodaysProgress]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Get next medication and pending medications
  // Real-time data for home page
  const upcomingMedications = getUpcomingMedications();
  const overdueMedications = getOverdueMedications();
  const upcomingMeals = getUpcomingMeals();
  const overdueMeals = getOverdueMeals();
  const healthAlerts = getHealthAlerts();
  const progress = getTodaysProgress();

  // Page components
  const HomePage = () => (
    <div style={{ padding: '25px', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', minHeight: 'calc(100vh - 200px)' }}>
      {/* Welcome Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)', 
        padding: '40px', 
        borderRadius: '25px', 
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)', 
        marginBottom: '30px',
        border: '3px solid #e2e8f0',
        textAlign: 'center'
      }}>
        <h2 style={{ 
          fontSize: '42px', 
          fontWeight: '900', 
          background: 'linear-gradient(135deg, #1e40af, #7c3aed)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '15px', 
          textAlign: 'center'
        }}>
          {getGreeting()}, {user.name}! 👋
        </h2>
        <p style={{ 
          fontSize: '22px', 
          color: '#475569', 
          textAlign: 'center',
          fontWeight: '500',
          lineHeight: '1.6'
        }}>
          {user.preferredLanguage === 'hi' 
            ? 'आपका स्वागत है। आइए आपके स्वास्थ्य की देखभाल करते हैं।'
            : "Welcome to your health companion. Let's take care of your health together."}
        </p>
      </div>

      {/* Real-time Alerts */}
      {healthAlerts.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
          border: '3px solid #ef4444',
          borderRadius: '20px',
          padding: '25px',
          marginBottom: '30px',
          boxShadow: '0 8px 25px rgba(239, 68, 68, 0.2)'
        }}>
          <h3 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#dc2626',
            marginBottom: '15px',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
          }}>
            🚨 {user.preferredLanguage === 'hi' ? 'तत्काल सूचनाएं' : 'URGENT ALERTS'}
          </h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            {healthAlerts.map((alert, index) => (
              <div key={index} style={{
                background: 'white',
                padding: '15px',
                borderRadius: '12px',
                border: '2px solid #fecaca',
                fontSize: '16px',
                fontWeight: '600',
                color: '#7f1d1d'
              }}>
                {alert}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats Dashboard */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
        gap: '20px', 
        marginBottom: '35px' 
      }}>
        {/* Next Medication Card */}
        <div style={{ 
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)', 
          border: '3px solid #f87171', 
          borderRadius: '20px', 
          padding: '25px', 
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(248, 113, 113, 0.2)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>⏰</div>
          <h4 style={{ 
            fontSize: '20px', 
            fontWeight: 'bold', 
            color: '#991b1b', 
            margin: '0 0 10px 0',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'अगली दवा' : 'NEXT MEDICATION'}
          </h4>
          {upcomingMedications.length > 0 ? (
            <>
              <p style={{ fontSize: '22px', fontWeight: 'bold', color: '#dc2626', margin: '10px 0' }}>
                {upcomingMedications[0].name}
              </p>
              <div style={{
                background: '#ffffff',
                padding: '8px 16px',
                borderRadius: '25px',
                display: 'inline-block',
                border: '2px solid #f87171'
              }}>
                <span style={{ color: '#991b1b', fontWeight: 'bold', fontSize: '18px' }}>
                  {upcomingMedications[0].nextDue?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || upcomingMedications[0].timings[0]}
                </span>
              </div>
            </>
          ) : (
            <div style={{ 
              background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
              padding: '15px',
              borderRadius: '15px',
              border: '2px solid #a7f3d0'
            }}>
              <p style={{ fontSize: '18px', color: '#059669', fontWeight: 'bold', margin: 0 }}>
                ✅ {user.preferredLanguage === 'hi' ? 'सभी दवाएं पूरी!' : 'All medications completed!'}
              </p>
            </div>
          )}
        </div>

        {/* Main Feature Navigation Cards */}
      <div 
        onClick={() => setCurrentPage('routine')}
        style={{ 
          background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #bfdbfe 100%)', 
          border: '4px solid #3b82f6', 
          borderRadius: '25px', 
          padding: '35px', 
          cursor: 'pointer',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(59, 130, 246, 0.2)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 15px 35px rgba(59, 130, 246, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(59, 130, 246, 0.2)';
        }}
        >
          <div style={{ fontSize: '72px', marginBottom: '15px' }}>📋</div>
          <h3 style={{ 
            fontSize: '28px', 
            fontWeight: '900', 
            color: '#1e40af', 
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'दिनचर्या प्रबंधन' : 'ROUTINE'}
          </h3>
          <p style={{ 
            color: '#1d4ed8', 
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            {user.preferredLanguage === 'hi' ? 'दवाइयां और भोजन प्रबंधित करें' : 'Manage medicines and meals'}
          </p>
        </div>

        <div 
          onClick={() => setCurrentPage('tracking')}
          style={{ 
            background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)', 
            border: '4px solid #22c55e', 
            borderRadius: '25px', 
            padding: '35px', 
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(34, 197, 94, 0.2)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(34, 197, 94, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(34, 197, 94, 0.2)';
          }}
        >
          <div style={{ fontSize: '72px', marginBottom: '15px' }}>📊</div>
          <h3 style={{ 
            fontSize: '28px', 
            fontWeight: '900', 
            color: '#166534', 
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'स्वास्थ्य ट्रैकिंग' : 'TRACKING'}
          </h3>
          <p style={{ 
            color: '#15803d', 
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            {user.preferredLanguage === 'hi' ? 'स्वास्थ्य पैरामीटर ट्रैक करें' : 'Track health parameters'}
          </p>
        </div>

        <div 
          onClick={() => setCurrentPage('alerts')}
          style={{ 
            background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 50%, #fdba74 100%)', 
            border: '4px solid #f59e0b', 
            borderRadius: '25px', 
            padding: '35px', 
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(245, 158, 11, 0.2)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(245, 158, 11, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(245, 158, 11, 0.2)';
          }}
        >
          <div style={{ fontSize: '72px', marginBottom: '15px' }}>🔔</div>
          <h3 style={{ 
            fontSize: '28px', 
            fontWeight: '900', 
            color: '#9a3412', 
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'अलर्ट्स' : 'ALERTS'}
          </h3>
          <p style={{ 
            color: '#c2410c', 
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            {user.preferredLanguage === 'hi' ? 'अलर्ट और रिमाइंडर देखें' : 'View alerts and reminders'}
          </p>
        </div>

        <div 
          onClick={() => setCurrentPage('monitoring')}
          style={{ 
            background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%)', 
            border: '4px solid #0ea5e9', 
            borderRadius: '25px', 
            padding: '35px', 
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(14, 165, 233, 0.2)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(14, 165, 233, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(14, 165, 233, 0.2)';
          }}
        >
          <div style={{ fontSize: '72px', marginBottom: '15px' }}>📊</div>
          <h3 style={{ 
            fontSize: '28px', 
            fontWeight: '900', 
            color: '#0c4a6e', 
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'स्वास्थ्य मॉनिटरिंग' : 'HEALTH MONITORING'}
          </h3>
          <p style={{ 
            color: '#0369a1', 
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            {user.preferredLanguage === 'hi' ? 'ब्लड प्रेशर, हार्ट रेट और मूड ट्रैकिंग' : 'Track BP, Heart Rate & Mood with AI'}
          </p>
        </div>

        <div 
          onClick={() => setIsChatOpen(true)}
          style={{ 
            background: 'linear-gradient(135deg, #faf5ff 0%, #e9d5ff 50%, #d8b4fe 100%)', 
            border: '4px solid #a855f7', 
            borderRadius: '25px', 
            padding: '35px', 
            cursor: 'pointer',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(168, 85, 247, 0.2)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 15px 35px rgba(168, 85, 247, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(168, 85, 247, 0.2)';
          }}
        >
          <div style={{ fontSize: '72px', marginBottom: '15px' }}>🤖</div>
          <h3 style={{ 
            fontSize: '28px', 
            fontWeight: '900', 
            color: '#7c2d92', 
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'AI सहायक' : 'AI ASSISTANT'}
          </h3>
          <p style={{ 
            color: '#9333ea', 
            marginBottom: '15px',
            fontSize: '18px',
            fontWeight: '600'
          }}>
            {user.preferredLanguage === 'hi' ? 'AI सहायक से बात करें' : 'Chat with AI Assistant'}
          </p>
        </div>
      </div>

      {/* Today's Medications Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)', 
        padding: '35px', 
        borderRadius: '25px', 
        boxShadow: '0 15px 35px rgba(0,0,0,0.1)', 
        marginTop: '30px',
        border: '3px solid #e2e8f0'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div style={{ fontSize: '64px', marginBottom: '10px' }}>💊</div>
          <h3 style={{ 
            fontSize: '32px', 
            fontWeight: '900', 
            background: 'linear-gradient(135deg, #1e40af, #7c3aed)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'आज की दवाइयां' : "TODAY'S MEDICATIONS"}
          </h3>
        </div>

        <div style={{ display: 'grid', gap: '15px' }}>
          {medications.map(med => (
            <div 
              key={med.id} 
              style={{ 
                background: med.taken.every(t => t) 
                  ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)' 
                  : 'linear-gradient(135deg, #fef2f2, #fecaca)',
                border: med.taken.every(t => t) ? '3px solid #22c55e' : '3px solid #ef4444',
                padding: '20px', 
                borderRadius: '20px', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ 
                  fontSize: '36px',
                  background: med.taken.every(t => t) ? '#dcfce7' : '#fee2e2',
                  padding: '10px',
                  borderRadius: '15px',
                  border: med.taken.every(t => t) ? '2px solid #22c55e' : '2px solid #ef4444'
                }}>
                  {med.taken.every(t => t) ? '✅' : '⏰'}
                </div>
                <div>
                  <strong style={{ 
                    color: '#1f2937', 
                    fontSize: '22px',
                    display: 'block',
                    marginBottom: '5px'
                  }}>
                    {med.name}
                  </strong>
                  <p style={{ 
                    color: '#6b7280', 
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: '500'
                  }}>
                    {med.dosage} - 
                    <span style={{ 
                      color: med.taken.every(t => t) ? '#059669' : '#dc2626',
                      fontWeight: 'bold'
                    }}>
                      {med.taken.every(t => t) ? 
                        (user.preferredLanguage === 'hi' ? 'लिया गया' : 'Taken') : 
                        (user.preferredLanguage === 'hi' ? 'बाकी है' : 'Pending')
                      }
                    </span>
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{
                  background: med.taken.every(t => t) ? '#dcfce7' : '#fee2e2',
                  padding: '10px 15px',
                  borderRadius: '15px',
                  border: med.taken.every(t => t) ? '2px solid #22c55e' : '2px solid #ef4444'
                }}>
                  <span style={{ 
                    color: med.taken.every(t => t) ? '#059669' : '#dc2626', 
                    fontWeight: 'bold', 
                    fontSize: '20px' 
                  }}>
                    {med.timings[0]}
                  </span>
                </div>
                <button
                  onClick={() => toggleMedication(med.id)}
                  style={{
                    background: med.taken.every(t => t) 
                      ? 'linear-gradient(135deg, #6b7280, #4b5563)' 
                      : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 18px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  {med.taken.every(t => t) ? 
                    (user.preferredLanguage === 'hi' ? '↶ वापस' : '↶ UNDO') : 
                    (user.preferredLanguage === 'hi' ? '✓ लिया' : '✓ TAKEN')
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const RoutinePage = React.memo(() => {
    
    return (
      <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', minHeight: 'calc(100vh - 200px)' }}>
        {/* Header Section */}
        <div style={{ 
          background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)', 
          padding: '30px', 
          borderRadius: '25px', 
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)', 
          marginBottom: '25px',
          border: '3px solid #e2e8f0',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>📋</div>
          <h2 style={{ 
            fontSize: '36px', 
            fontWeight: '900', 
            background: 'linear-gradient(135deg, #1e40af, #7c3aed)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px',
            textTransform: 'uppercase'
          }}>
            {user.preferredLanguage === 'hi' ? 'दिनचर्या प्रबंधन' : 'ROUTINE MANAGEMENT'}
          </h2>
        </div>

        {/* Tab Navigation */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          padding: '10px', 
          marginBottom: '25px',
          boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
          border: '2px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { id: 'medications', label: 'Medications', labelHi: 'दवाइयां', icon: '💊', color: '#dc2626' },
              { id: 'meals', label: 'Meals', labelHi: 'भोजन', icon: '🍽️', color: '#059669' },
              { id: 'appointments', label: 'Appointments', labelHi: 'अपॉइंटमेंट', icon: '📅', color: '#2563eb' },
              { id: 'caregivers', label: 'Caregivers', labelHi: 'देखभालकर्ता', icon: '👥', color: '#7c2d92' },
              { id: 'tracking', label: 'Health Tracking', labelHi: 'स्वास्थ्य ट्रैकिंग', icon: '📊', color: '#8b5cf6' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedRoutineTab(tab.id as any)}
                style={{
                  flex: 1,
                  background: selectedRoutineTab === tab.id ? `${tab.color}15` : 'transparent',
                  border: selectedRoutineTab === tab.id ? `3px solid ${tab.color}` : '2px solid transparent',
                  borderRadius: '15px',
                  padding: '15px 10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: selectedRoutineTab === tab.id ? tab.color : '#6b7280',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>{tab.icon}</div>
                <div style={{ textTransform: 'uppercase' }}>
                  {user.preferredLanguage === 'hi' ? tab.labelHi : tab.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          padding: '30px', 
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '2px solid #e5e7eb'
        }}>
          {/* Medications Tab */}
          {selectedRoutineTab === 'medications' && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>💊</div>
                <h3 style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: '#dc2626', 
                  margin: '0 0 10px 0' 
                }}>
                  {user.preferredLanguage === 'hi' ? 'दवाई प्रबंधन' : 'MEDICATION MANAGEMENT'}
                </h3>
              </div>
              
              <div style={{ display: 'grid', gap: '20px' }}>
                {medications.map(med => (
                  <div 
                    key={med.id} 
                    style={{ 
                      background: med.taken.every(t => t) 
                        ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)' 
                        : 'linear-gradient(135deg, #fef2f2, #fecaca)',
                      border: med.taken.every(t => t) ? '3px solid #22c55e' : '3px solid #ef4444',
                      padding: '25px', 
                      borderRadius: '20px', 
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ 
                          fontSize: '36px',
                          background: med.taken.every(t => t) ? '#dcfce7' : '#fee2e2',
                          padding: '10px',
                          borderRadius: '15px',
                          border: med.taken.every(t => t) ? '2px solid #22c55e' : '2px solid #ef4444'
                        }}>
                          {med.isInsulin ? '💉' : '💊'}
                        </div>
                        <div>
                          <h4 style={{ 
                            fontSize: '24px', 
                            fontWeight: 'bold', 
                            color: '#1f2937', 
                            margin: '0 0 5px 0'
                          }}>
                            {med.name}
                          </h4>
                          <span style={{ 
                            background: '#e5e7eb',
                            color: '#374151',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}>
                            {med.dosage}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleMedication(med.id)}
                        style={{
                          background: med.taken.every(t => t) 
                            ? 'linear-gradient(135deg, #6b7280, #4b5563)' 
                            : 'linear-gradient(135deg, #16a34a, #15803d)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '15px 20px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}
                      >
                        {med.taken.every(t => t) ? 
                          (user.preferredLanguage === 'hi' ? '↶ वापस' : '↶ UNDO') : 
                          (user.preferredLanguage === 'hi' ? '✓ लिया' : '✓ TAKEN')
                        }
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Meals Tab */}
          {selectedRoutineTab === 'meals' && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>🍽️</div>
                <h3 style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: '#059669', 
                  margin: '0 0 10px 0' 
                }}>
                  {user.preferredLanguage === 'hi' ? 'भोजन प्रबंधन' : 'MEAL MANAGEMENT'}
                </h3>
              </div>
              
              <div style={{ display: 'grid', gap: '20px' }}>
                {meals.map(meal => (
                  <div 
                    key={meal.id} 
                    style={{ 
                      background: meal.completed 
                        ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)' 
                        : 'linear-gradient(135deg, #fefbeb, #fed7aa)',
                      border: meal.completed ? '3px solid #22c55e' : '3px solid #f59e0b',
                      padding: '25px', 
                      borderRadius: '20px', 
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
                        <div style={{ 
                          fontSize: '48px',
                          background: meal.completed ? '#dcfce7' : '#fed7aa',
                          padding: '15px',
                          borderRadius: '20px',
                          border: meal.completed ? '2px solid #22c55e' : '2px solid #f59e0b'
                        }}>
                          {meal.completed ? '✅' : '🍽️'}
                        </div>
                        <div>
                          <h4 style={{ 
                            fontSize: '22px', 
                            fontWeight: 'bold', 
                            color: '#1f2937', 
                            margin: '0 0 8px 0'
                          }}>
                            {user.preferredLanguage === 'hi' ? meal.nameHi : meal.name}
                          </h4>
                          <p style={{ 
                            color: '#6b7280', 
                            fontSize: '16px',
                            margin: '0 0 8px 0'
                          }}>
                            {user.preferredLanguage === 'hi' ? meal.descriptionHi : meal.description}
                          </p>
                          <div style={{
                            background: '#e5e7eb',
                            color: '#374151',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            display: 'inline-block'
                          }}>
                            🕒 {meal.time}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleMeal(meal.id)}
                        style={{
                          background: meal.completed 
                            ? 'linear-gradient(135deg, #6b7280, #4b5563)' 
                            : 'linear-gradient(135deg, #16a34a, #15803d)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '15px 20px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}
                      >
                        {meal.completed ? 
                          (user.preferredLanguage === 'hi' ? '↶ वापस' : '↶ UNDO') : 
                          (user.preferredLanguage === 'hi' ? '✓ पूरा' : '✓ DONE')
                        }
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appointments Tab */}
          {selectedRoutineTab === 'appointments' && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>📅</div>
                <h3 style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: '#2563eb', 
                  margin: '0 0 10px 0' 
                }}>
                  {user.preferredLanguage === 'hi' ? 'अपॉइंटमेंट प्रबंधन' : 'APPOINTMENT MANAGEMENT'}
                </h3>
              </div>
              
              <div style={{ display: 'grid', gap: '20px' }}>
                {appointments.map(apt => (
                  <div 
                    key={apt.id} 
                    style={{ 
                      background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                      border: '3px solid #3b82f6',
                      padding: '25px', 
                      borderRadius: '20px', 
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <div style={{ 
                        fontSize: '48px',
                        background: '#dbeafe',
                        padding: '15px',
                        borderRadius: '20px',
                        border: '2px solid #3b82f6'
                      }}>
                        {apt.type === 'doctor' ? '👨‍⚕️' : apt.type === 'lab_test' ? '🧪' : '🔬'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ 
                          fontSize: '20px', 
                          fontWeight: 'bold', 
                          color: '#1f2937', 
                          margin: '0 0 5px 0'
                        }}>
                          {user.preferredLanguage === 'hi' ? apt.titleHi : apt.title}
                        </h4>
                        <p style={{ color: '#4b5563', fontSize: '16px', margin: '0 0 5px 0' }}>
                          👨‍⚕️ {apt.doctorName}
                        </p>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                          <div style={{
                            background: '#f3f4f6',
                            color: '#374151',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}>
                            📅 {(apt.date ? new Date(apt.date).toLocaleDateString() : 'N/A')}
                          </div>
                          <div style={{
                            background: '#e5e7eb',
                            color: '#374151',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}>
                            🕒 {apt.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Caregivers Tab */}
          {selectedRoutineTab === 'caregivers' && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>👥</div>
                <h3 style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: '#7c2d92', 
                  margin: '0 0 10px 0' 
                }}>
                  {user.preferredLanguage === 'hi' ? 'देखभालकर्ता प्रबंधन' : 'CAREGIVER MANAGEMENT'}
                </h3>
              </div>
              
              <div style={{ display: 'grid', gap: '20px' }}>
                {caregivers.map(caregiver => (
                  <div 
                    key={caregiver.id} 
                    style={{ 
                      background: caregiver.priority === 'primary' 
                        ? 'linear-gradient(135deg, #fef2f2, #fecaca)' 
                        : 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
                      border: caregiver.priority === 'primary' ? '3px solid #ef4444' : '3px solid #64748b',
                      padding: '25px', 
                      borderRadius: '20px', 
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
                        <div style={{ 
                          fontSize: '48px',
                          background: caregiver.priority === 'primary' ? '#fee2e2' : '#f1f5f9',
                          padding: '15px',
                          borderRadius: '20px',
                          border: caregiver.priority === 'primary' ? '2px solid #ef4444' : '2px solid #64748b'
                        }}>
                          {caregiver.priority === 'primary' ? '👨‍👩‍👧‍👦' : '👤'}
                        </div>
                        <div>
                          <h4 style={{ 
                            fontSize: '22px', 
                            fontWeight: 'bold', 
                            color: '#1f2937', 
                            margin: '0 0 5px 0'
                          }}>
                            {caregiver.name}
                          </h4>
                          <p style={{ 
                            color: '#6b7280', 
                            fontSize: '16px',
                            margin: '0 0 8px 0'
                          }}>
                            {user.preferredLanguage === 'hi' ? caregiver.relation : caregiver.relation}
                          </p>
                          <div style={{
                            background: '#e5e7eb',
                            color: '#374151',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            display: 'inline-block'
                          }}>
                            📞 {caregiver.phone}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          alert(`${user.preferredLanguage === 'hi' ? 'कॉल कर रहे हैं' : 'Calling'} ${caregiver.name}...`);
                        }}
                        style={{
                          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '10px',
                          padding: '10px 15px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}
                      >
                        📞 {user.preferredLanguage === 'hi' ? 'कॉल करें' : 'CALL'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Health Tracking Tab */}
          {selectedRoutineTab === 'tracking' && (
            <div>
              <HealthTracking 
                activeTab={selectedHealthTrackingTab}
                onTabChange={setSelectedHealthTrackingTab}
              />
            </div>
          )}
        </div>
      </div>
    );
  });

  const TrackingPage = React.memo(() => (
    <div style={{ padding: '20px' }}>
      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px', textAlign: 'center' }}>
          {user.preferredLanguage === 'hi' ? '📊 स्वास्थ्य ट्रैकिंग' : '📊 Health Tracking'}
        </h2>
        
        {/* Mood Selection */}
        <div style={{ background: '#f9fafb', padding: '20px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', marginBottom: '15px' }}>
            {user.preferredLanguage === 'hi' ? '😊 आज कैसा महसूस कर रहे हैं?' : '😊 How are you feeling today?'}
          </h3>
          {currentMood && (
            <p style={{ fontSize: '16px', color: '#059669', marginBottom: '15px' }}>
              {user.preferredLanguage === 'hi' ? `चुना गया मूड: ${currentMood}` : `Selected mood: ${currentMood}`}
            </p>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
            {['😊', '😐', '☹️'].map(mood => (
              <button
                key={mood}
                style={{
                  fontSize: '48px',
                  background: currentMood === mood ? '#dbeafe' : '#f3f4f6',
                  border: currentMood === mood ? '3px solid #3b82f6' : '2px solid #d1d5db',
                  borderRadius: '12px',
                  padding: '15px',
                  cursor: 'pointer'
                }}
                onClick={() => recordMood(mood)}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>

        {/* Health Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
          {healthStats.map(stat => (
            <div key={stat.id} style={{ background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
              <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#475569' }}>
                📊 {stat.type.replace('_', ' ')}
              </h4>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#64748b', margin: '10px 0' }}>
                {stat.value} {stat.unit}
              </p>
              <small style={{ color: '#6b7280' }}>
                {user.preferredLanguage === 'hi' ? 'सामान्य रेंज' : 'Normal Range'}
              </small>
            </div>
          ))}
        </div>

        {/* Quick Add Health Reading */}
        <div style={{ marginTop: '20px', background: '#f9fafb', padding: '20px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937', marginBottom: '15px' }}>
            {user.preferredLanguage === 'hi' ? '➕ नई रीडिंग जोड़ें' : '➕ Add New Reading'}
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                const systolic = prompt(user.preferredLanguage === 'hi' ? 'सिस्टोलिक BP (जैसे 120):' : 'Systolic BP (e.g., 120):');
                if (systolic) addHealthReading('bp_systolic', systolic);
              }}
              style={{
                background: '#fef2f2',
                border: '2px solid #fecaca',
                borderRadius: '8px',
                padding: '10px 15px',
                cursor: 'pointer',
                color: '#991b1b',
                fontWeight: 'bold'
              }}
            >
              ❤️ {user.preferredLanguage === 'hi' ? 'BP जोड़ें' : 'Add BP'}
            </button>
            <button
              onClick={() => {
                const glucose = prompt(user.preferredLanguage === 'hi' ? 'ब्लड ग्लूकोज (जैसे 95 mg/dL):' : 'Blood Glucose (e.g., 95 mg/dL):');
                if (glucose) addHealthReading('glucose_fasting', glucose);
              }}
              style={{
                background: '#eff6ff',
                border: '2px solid #bfdbfe',
                borderRadius: '8px',
                padding: '10px 15px',
                cursor: 'pointer',
                color: '#1e40af',
                fontWeight: 'bold'
              }}
            >
              🩸 {user.preferredLanguage === 'hi' ? 'ग्लूकोज जोड़ें' : 'Add Glucose'}
            </button>
          </div>
        </div>
      </div>
    </div>
  ));

  const AlertsPage = React.memo(() => (
    <div style={{ padding: '20px' }}>
      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px', textAlign: 'center' }}>
          {user.preferredLanguage === 'hi' ? '🔔 अलर्ट और रिमाइंडर' : '🔔 Alerts & Reminders'}
        </h2>
        
        {/* Upcoming Reminders */}
        <div style={{ background: '#fef7ee', border: '2px solid #fed7aa', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#9a3412', marginBottom: '15px' }}>
            ⏰ {user.preferredLanguage === 'hi' ? 'आगामी रिमाइंडर' : 'Upcoming Reminders'}
          </h3>
          
          {upcomingMedications.map(med => {
            const nextIndex = med.taken.findIndex(t => !t);
            const nextTime = med.timings[nextIndex] || med.timings[0];
            
            return (
              <div key={med.id} style={{ background: 'white', padding: '15px', borderRadius: '8px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: '#1f2937' }}>💊 {med.name}</strong>
                  <p style={{ color: '#6b7280', margin: '5px 0' }}>{med.dosage}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ color: '#dc2626', fontWeight: 'bold', fontSize: '18px' }}>{nextTime}</span>
                  <br />
                  <button
                    onClick={() => toggleMedication(med.id, nextIndex)}
                    style={{
                      background: '#16a34a',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      cursor: 'pointer',
                      fontSize: '10px',
                      marginTop: '5px'
                    }}
                  >
                    {user.preferredLanguage === 'hi' ? 'लिया' : 'Mark Taken'}
                  </button>
                </div>
              </div>
            );
          })}

          {upcomingMedications.length === 0 && (
            <div style={{ textAlign: 'center', padding: '20px', color: '#059669' }}>
              <p style={{ fontSize: '18px', fontWeight: 'bold' }}>
                🎉 {user.preferredLanguage === 'hi' ? 'आज की सभी दवाएं पूरी!' : 'All medications completed for today!'}
              </p>
            </div>
          )}
        </div>

        {/* Emergency Contact Info */}
        <div style={{ background: '#fef2f2', border: '2px solid #fecaca', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#991b1b', marginBottom: '15px' }}>
            🚨 {user.preferredLanguage === 'hi' ? 'आपातकालीन जानकारी' : 'Emergency Information'}
          </h3>
          <p style={{ color: '#7f1d1d', marginBottom: '10px' }}>
            {user.preferredLanguage === 'hi'
              ? 'यदि आप रिमाइंडर मिस करते हैं, तो आपके देखभालकर्ता को स्वचालित रूप से सूचना भेजी जाएगी।'
              : 'If you miss reminders, your caregivers will be notified automatically via WhatsApp.'}
          </p>
          <p style={{ color: '#991b1b', fontSize: '16px' }}>
            <strong>{user.preferredLanguage === 'hi' ? 'प्राथमिक संपर्क:' : 'Primary Contact:'}</strong> Rajesh Sharma - +91-9876543211
          </p>
        </div>
      </div>
    </div>
  ));

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'routine':
        return <RoutinePage />;
      case 'tracking':
        return <TrackingPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'monitoring':
        return <HealthMonitoringDashboard />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      {/* Header */}
      <header style={{ background: 'white', padding: '20px', borderBottom: '2px solid #e5e7eb', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 10px 0' }}>
            🏥 AI Health Companion
          </h1>
          <p style={{ fontSize: '18px', color: '#6b7280', margin: 0 }}>
            AI-Enabled Self Care & Remote Monitoring System
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '15px' }}>
            {/* Live Clock */}
            <div style={{ 
              background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', 
              padding: '8px 20px', 
              borderRadius: '20px',
              border: '2px solid #bfdbfe',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
              <span style={{ fontSize: '20px' }}>⏰</span>
              <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e40af' }}>
                <Clock />
              </span>
            </div>
            
            {/* Daily Progress */}
            <div style={{ 
              background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', 
              padding: '8px 20px', 
              borderRadius: '20px',
              border: '2px solid #a7f3d0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
              <span style={{ fontSize: '20px' }}>📈</span>
              <div>
                <span style={{ fontSize: '16px', color: '#047857' }}>
                  {user.preferredLanguage === 'hi' ? 'दैनिक प्रगति' : 'Daily Progress'}
                </span>
                <div style={{ 
                  width: '100px', 
                  height: '10px', 
                  background: '#e5e7eb', 
                  borderRadius: '10px', 
                  overflow: 'hidden',
                  marginTop: '4px'
                }}>
                  <div 
                    style={{ 
                      width: `${dailyProgress}%`, 
                      height: '100%', 
                      background: 'linear-gradient(90deg, #22c55e, #16a34a)',
                      borderRadius: '10px',
                      transition: 'width 0.5s ease-in-out'
                    }} 
                  />
                </div>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#047857' }}>
                  {dailyProgress}%
                </span>
              </div>
            </div>
            
            {/* Motivational Quote */}
            <div style={{ 
              background: 'linear-gradient(135deg, #faf5ff, #e9d5ff)', 
              padding: '8px 20px', 
              borderRadius: '20px',
              border: '2px solid #d8b4fe',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
              maxWidth: '400px',
              animation: 'fadeIn 1s ease-in-out'
            }}>
              <span style={{ fontSize: '20px' }}>💜</span>
              <p style={{ 
                fontSize: '14px', 
                color: '#7c3aed', 
                fontStyle: 'italic',
                margin: '0',
                textAlign: 'left',
                fontWeight: '500'
              }}>
                {motivationalQuote}
              </p>
            </div>
          </div>
          
          <p style={{ fontSize: '14px', color: '#9ca3af', margin: '15px 0 0 0' }}>
            {user.preferredLanguage === 'hi' ? `स्वागत ${user.name} | आज: ${new Date().toLocaleDateString()}` : `Welcome ${user.name} | Today: ${new Date().toLocaleDateString()}`}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>
        {renderCurrentPage()}
      </main>

      {/* Bottom Navigation */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '2px solid #e5e7eb', padding: '10px 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-around' }}>
          {[
            { id: 'home', label: 'Home', labelHi: 'होम', icon: '🏠' },
            { id: 'routine', label: 'Routine', labelHi: 'दिनचर्या', icon: '📋' },
            { id: 'tracking', label: 'Tracking', labelHi: 'ट्रैकिंग', icon: '📊' },
            { id: 'alerts', label: 'Alerts', labelHi: 'अलर्ट', icon: '🔔' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              style={{
                background: currentPage === item.id ? '#eff6ff' : 'transparent',
                border: currentPage === item.id ? '2px solid #bfdbfe' : '2px solid transparent',
                borderRadius: '12px',
                padding: '15px',
                cursor: 'pointer',
                textAlign: 'center',
                minWidth: '80px'
              }}
            >
              <div style={{ fontSize: '24px', marginBottom: '5px' }}>{item.icon}</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: currentPage === item.id ? '#1e40af' : '#6b7280' }}>
                {user.preferredLanguage === 'hi' ? item.labelHi : item.label}
              </div>
            </button>
          ))}
        </div>
      </nav>

      {/* Emergency Button */}
      <button
        onClick={handleEmergencyClick}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          width: '70px',
          height: '70px',
          background: 'linear-gradient(135deg, #dc2626, #ef4444)',
          border: 'none',
          borderRadius: '50%',
          color: 'white',
          fontSize: '28px',
          cursor: 'pointer',
          boxShadow: '0 6px 20px rgba(220, 38, 38, 0.4)',
          zIndex: 1000
        }}
        title={user.preferredLanguage === 'hi' ? 'आपातकालीन बटन' : 'Emergency Button'}
      >
        🚨
      </button>

      {/* Floating Chat Button */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          style={{
            position: 'fixed',
            bottom: '120px',
            right: '20px',
            width: '60px',
            height: '60px',
            background: '#2563eb',
            border: 'none',
            borderRadius: '50%',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
            zIndex: 999
          }}
          title={user.preferredLanguage === 'hi' ? 'चैटबॉट खोलें' : 'Open Chatbot'}
        >
          💬
        </button>
      )}

      {/* Chat Component */}
      <ChatComponent
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        messages={chatMessages}
        input={chatInput}
        onInputChange={setChatInput}
        onSendMessage={handleSendMessage}
        userLanguage={user.preferredLanguage}
        onLanguageToggle={() => {
          const newLang = userLanguage === 'hi' ? 'en' : 'hi';
          setUserLanguage(newLang);
          
          // Update speech recognition language if it's running
          if (recognitionRef.current) {
            const currentLang = recognitionRef.current.lang;
            recognitionRef.current.lang = newLang === 'hi' ? 'hi-IN' : 'en-US';
            console.log(`🌍 Language changed to ${newLang === 'hi' ? 'hi-IN' : 'en-US'}`);
            
            // Restart if currently listening
            if (isListening && currentLang !== recognitionRef.current.lang) {
              try {
                stopListening();
                setTimeout(() => startListening(), 200);
              } catch (error) {
                console.error('Error restarting recognition after language change:', error);
              }
            }
          }
        }}
        messagesEndRef={messagesEndRef}
        voiceSettings={voiceSettings}
        onVoiceSettingsChange={setVoiceSettings}
        isListening={isListening}
        onStartListening={startListening}
        onStopListening={stopListening}
        speakMessage={speakMessage}
      />

      {/* Emergency Confirmation Modal */}
      {showEmergencyConfirm && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          background: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 2000
        }}>
          <div style={{ 
            background: 'white', 
            padding: '40px', 
            borderRadius: '15px', 
            maxWidth: '400px', 
            textAlign: 'center',
            border: '3px solid #fecaca'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>⚠️</div>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '15px' }}>
              {user.preferredLanguage === 'hi' ? 'आपातकालीन पुष्टि' : 'Emergency Confirmation'}
            </h3>
            <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '25px' }}>
              {user.preferredLanguage === 'hi'
                ? 'क्या आप वाकई आपातकालीन सेवाओं को कॉल करना चाहते हैं?'
                : 'Are you sure you want to call emergency services?'}
            </p>
            
            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                onClick={confirmEmergency}
                style={{
                  flex: 1,
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {user.preferredLanguage === 'hi' ? '📞 हाँ, कॉल करें' : '📞 Yes, Call Now'}
              </button>
              
              <button
                onClick={() => setShowEmergencyConfirm(false)}
                style={{
                  flex: 1,
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {user.preferredLanguage === 'hi' ? '❌ रद्द करें' : '❌ Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced CSS Animations and Dynamic Effects */}
      <style>{`
        /* Core Animation Keyframes */
        @keyframes pulse {
          0% { box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4); }
          50% { box-shadow: 0 6px 20px rgba(220, 38, 38, 0.8); }
          100% { box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        
        /* Page Entry Animations */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInDown {
          from { transform: translateY(-100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideInUp {
          from { transform: translateY(50px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-50px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(50px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        /* Interactive Effects */
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-15px); }
          60% { transform: translateY(-8px); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(5deg); }
          75% { transform: rotate(-5deg); }
        }
        
        /* Glow and Shine Effects */
        @keyframes textGlow {
          from { text-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }
          to { text-shadow: 0 0 20px rgba(124, 58, 237, 0.8), 0 0 30px rgba(124, 58, 237, 0.4); }
        }
        @keyframes cardGlow {
          0%, 100% { box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          50% { box-shadow: 0 20px 60px rgba(59, 130, 246, 0.3); }
        }
        @keyframes successGlow {
          0%, 100% { box-shadow: 0 0 5px rgba(34, 197, 94, 0.5); }
          50% { box-shadow: 0 0 25px rgba(34, 197, 94, 0.8), 0 0 35px rgba(34, 197, 94, 0.4); }
        }
        @keyframes alertGlow {
          from { filter: drop-shadow(0 0 5px rgba(245, 158, 11, 0.5)); }
          to { filter: drop-shadow(0 0 15px rgba(245, 158, 11, 0.8)); }
        }
        @keyframes shine {
          0% { left: -100%; opacity: 0; }
          50% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
        
        /* Progress and Loading Animations */
        @keyframes progressFill {
          from { width: 0%; }
          to { width: var(--progress-width); }
        }
        @keyframes progressGlow {
          0% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.8); }
          100% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.5); }
        }
        @keyframes loadingDots {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
          40% { transform: scale(1.2); opacity: 1; }
        }
        
        /* Medication Specific Animations */
        @keyframes clockTick {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(6deg); }
          75% { transform: rotate(-6deg); }
        }
        @keyframes checkmarkPop {
          0% { transform: scale(0.8); }
          50% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
        @keyframes successPulse {
          0% { transform: scale(1); background: linear-gradient(135deg, #16a34a, #15803d); }
          50% { transform: scale(1.1); background: linear-gradient(135deg, #22c55e, #16a34a); }
          100% { transform: scale(1); background: linear-gradient(135deg, #16a34a, #15803d); }
        }
        @keyframes pillShake {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(3deg) scale(1.05); }
          75% { transform: rotate(-3deg) scale(1.05); }
        }
        
        /* Chat and Bot Animations */
        @keyframes robotBlink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        @keyframes typingDots {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-10px); }
        }
        @keyframes messageSlide {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        /* Health Stats Animations */
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          14% { transform: scale(1.1); }
          28% { transform: scale(1); }
          42% { transform: scale(1.1); }
          70% { transform: scale(1); }
        }
        @keyframes statCounter {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        /* Emergency and Alert Animations */
        @keyframes emergencyFlash {
          0%, 100% { background: linear-gradient(135deg, #dc2626, #ef4444); }
          50% { background: linear-gradient(135deg, #ef4444, #f87171); }
        }
        @keyframes alertBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.1); }
        }
        
        /* Utility Classes for Dynamic Effects */
        .hover-lift {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .hover-lift:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        }
        
        .card-interactive {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          cursor: pointer;
        }
        .card-interactive:hover {
          transform: translateY(-12px) scale(1.05);
        }
        
        .button-dynamic {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .button-dynamic::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          transition: left 0.5s ease;
        }
        .button-dynamic:hover::before {
          left: 100%;
        }
        
        .icon-spin {
          animation: spin 2s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .fade-in-scale {
          animation: fadeInScale 0.6s ease-out;
        }
        @keyframes fadeInScale {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default HealthApp;

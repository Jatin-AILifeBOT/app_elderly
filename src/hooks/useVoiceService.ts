// React Hook for Voice Services Integration
import { useState, useEffect, useCallback, useRef } from 'react';
import { VoiceService, TranscriptionResult, TTSOptions, ChatMessage } from '../services/voiceService';
import { getAzureConfig, validateAzureConfig } from '../config/azureConfig';

export interface UseVoiceServiceOptions {
  onTranscription?: (result: TranscriptionResult) => void;
  onError?: (error: string) => void;
  onAIResponse?: (response: string) => void;
  userContext?: any;
}

export interface VoiceServiceState {
  isListening: boolean;
  isProcessing: boolean;
  isReady: boolean;
  error: string | null;
  lastTranscription: TranscriptionResult | null;
  lastAIResponse: string | null;
}

export const useVoiceService = (options: UseVoiceServiceOptions = {}) => {
  const [state, setState] = useState<VoiceServiceState>({
    isListening: false,
    isProcessing: false,
    isReady: false,
    error: null,
    lastTranscription: null,
    lastAIResponse: null
  });

  const voiceServiceRef = useRef<VoiceService | null>(null);
  const conversationHistoryRef = useRef<ChatMessage[]>([]);

  // Initialize voice service
  useEffect(() => {
    const initializeService = async () => {
      try {
        const config = getAzureConfig();
        
        if (!validateAzureConfig(config)) {
          setState(prev => ({
            ...prev,
            error: 'Azure configuration is incomplete. Please check your environment variables.',
            isReady: false
          }));
          return;
        }

        const { initializeVoiceService } = await import('../services/voiceService');
        
        voiceServiceRef.current = initializeVoiceService({
          azureOpenAIEndpoint: config.openAI.endpoint,
          azureOpenAIKey: config.openAI.apiKey,
          azureOpenAIDeploymentName: config.openAI.deploymentName,
          azureTTSKey: config.tts?.apiKey,
          azureTTSRegion: config.tts?.region
        });

        // Set up callbacks
        voiceServiceRef.current.onTranscription((result: TranscriptionResult) => {
          setState(prev => ({
            ...prev,
            lastTranscription: result,
            error: null
          }));
          
          if (options.onTranscription) {
            options.onTranscription(result);
          }
        });

        voiceServiceRef.current.onError((error: string) => {
          setState(prev => ({
            ...prev,
            error,
            isListening: false,
            isProcessing: false
          }));
          
          if (options.onError) {
            options.onError(error);
          }
        });

        setState(prev => ({
          ...prev,
          isReady: true,
          error: null
        }));

      } catch (error) {
        console.error('Failed to initialize voice service:', error);
        setState(prev => ({
          ...prev,
          error: `Failed to initialize voice service: ${error}`,
          isReady: false
        }));
      }
    };

    initializeService();
  }, []);

  // Start listening
  const startListening = useCallback((language: 'en-US' | 'hi-IN' = 'hi-IN') => {
    if (voiceServiceRef.current && state.isReady) {
      try {
        voiceServiceRef.current.startTranscription(language);
        setState(prev => ({
          ...prev,
          isListening: true,
          error: null
        }));
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: `Failed to start listening: ${error}`,
          isListening: false
        }));
      }
    }
  }, [state.isReady]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (voiceServiceRef.current) {
      voiceServiceRef.current.stopTranscription();
      setState(prev => ({
        ...prev,
        isListening: false
      }));
    }
  }, []);

  // Get AI response
  const getAIResponse = useCallback(async (message: string) => {
    if (!voiceServiceRef.current || !state.isReady) {
      throw new Error('Voice service not ready');
    }

    setState(prev => ({
      ...prev,
      isProcessing: true,
      error: null
    }));

    try {
      // Add user message to conversation history
      conversationHistoryRef.current.push({
        role: 'user',
        content: message
      });

      const response = await voiceServiceRef.current.getAIResponse(
        message,
        conversationHistoryRef.current,
        options.userContext || {}
      );

      // Add AI response to conversation history
      conversationHistoryRef.current.push({
        role: 'assistant',
        content: response
      });

      setState(prev => ({
        ...prev,
        lastAIResponse: response,
        isProcessing: false,
        error: null
      }));

      if (options.onAIResponse) {
        options.onAIResponse(response);
      }

      return response;
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Failed to get AI response: ${error}`,
        isProcessing: false
      }));
      throw error;
    }
  }, [state.isReady, options.userContext, options.onAIResponse]);

  // Speak text with Azure TTS
  const speak = useCallback(async (
    text: string,
    ttsOptions: Partial<TTSOptions> = {}
  ) => {
    if (!voiceServiceRef.current) {
      throw new Error('Voice service not ready');
    }

    const defaultOptions: TTSOptions = {
      voice: 'hi-IN-SwaraNeural',
      rate: 0.9,
      pitch: 1.0,
      volume: 0.9,
      language: 'hi-IN'
    };

    const options = { ...defaultOptions, ...ttsOptions };

    try {
      const audioData = await voiceServiceRef.current.speakWithAzureTTS(text, options);
      
      if (audioData) {
        // Play the audio data
        const audioBlob = new Blob([Uint8Array.from(atob(audioData), c => c.charCodeAt(0))], { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
        };
        
        await audio.play();
      }
    } catch (error) {
      console.error('Failed to speak text:', error);
      throw error;
    }
  }, []);

  // Clear conversation history
  const clearHistory = useCallback(() => {
    conversationHistoryRef.current = [];
    setState(prev => ({
      ...prev,
      lastTranscription: null,
      lastAIResponse: null
    }));
  }, []);

  // Get service status
  const getStatus = useCallback(() => {
    if (voiceServiceRef.current) {
      return voiceServiceRef.current.getStatus();
    }
    return {
      openAI: false,
      speechRecognition: false,
      isListening: false
    };
  }, []);

  // Get available voices
  const getAvailableVoices = useCallback(() => {
    if (voiceServiceRef.current) {
      return voiceServiceRef.current.getAvailableVoices();
    }
    return [];
  }, []);

  return {
    // State
    ...state,
    
    // Actions
    startListening,
    stopListening,
    getAIResponse,
    speak,
    clearHistory,
    getStatus,
    getAvailableVoices,
    
    // Conversation history
    conversationHistory: conversationHistoryRef.current
  };
};

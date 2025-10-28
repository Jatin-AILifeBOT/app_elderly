// Voice Service for Azure TTS and OpenAI Integration
// Using HTTP requests to Azure OpenAI (matching your FastAPI pattern)

// Types for voice services
export interface VoiceConfig {
  azureOpenAIEndpoint: string;
  azureOpenAIKey: string;
  azureOpenAIDeploymentName: string;
  azureTTSKey?: string;
  azureTTSRegion?: string;
}

export interface TranscriptionResult {
  text: string;
  confidence: number;
  isFinal: boolean;
  language: string;
}

export interface TTSOptions {
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
  language: 'en-US' | 'hi-IN';
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class VoiceService {
  private voiceConfig: VoiceConfig;
  private recognition: any = null;
  private isListening = false;
  private recognitionState: 'inactive' | 'starting' | 'active' | 'stopping' = 'inactive';
  private onTranscriptionCallback?: (result: TranscriptionResult) => void;
  private onErrorCallback?: (error: string) => void;
  private httpSession: any = null;

  constructor(config: VoiceConfig) {
    this.voiceConfig = config;
    this.initializeSpeechRecognition();
  }

  // Initialize HTTP session for Azure OpenAI calls
  private async initializeHTTPSession() {
    if (!this.httpSession) {
      // Create a simple fetch-based session
      this.httpSession = {
        post: async (url: string, options: any) => {
          return fetch(url, options);
        }
      };
    }
  }

  // Initialize Web Speech API for live transcription
  // Initialize speech recognition with better error handling
  private initializeSpeechRecognition() {
    // Check if we're in a secure context (HTTPS or localhost)
    const isSecureContext = window.isSecureContext || window.location.hostname === 'localhost';
    
    if (!isSecureContext) {
      console.warn('⚠️ Speech recognition requires HTTPS or localhost');
      if (this.onErrorCallback) {
        this.onErrorCallback('Speech recognition requires HTTPS or localhost');
      }
      return;
    }

    // Check browser support
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('⚠️ Speech recognition not supported in this browser');
      if (this.onErrorCallback) {
        this.onErrorCallback('Speech recognition not supported in this browser');
      }
      return;
    }

    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      // Configure recognition settings for better reliability
      this.recognition.continuous = false; // Changed to false for better reliability
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1; // Simplified to 1 for better compatibility
      this.recognition.lang = 'en-US'; // Start with English for better compatibility

      // Enhanced error handling with auto-recovery (inspired by your JS code)
      this.recognition.onerror = (event: any) => {
        console.error('🚨 Speech recognition error:', event.error);
        console.error('Error details:', event);
        
        this.isListening = false;
        this.recognitionState = 'inactive';
        
        let errorMessage = 'Voice recognition error. Please try again.';
        let shouldRetry = false;
        let retryDelay = 1000;
        
        switch (event.error) {
          case 'no-speech':
            console.log('🔇 No speech detected, continuing to listen...');
            // Don't stop listening for no-speech errors - this is normal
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
          case 'language-not-supported':
            errorMessage = 'Language not supported. Please try English.';
            break;
          default:
            errorMessage = `Voice recognition error: ${event.error}. Please try again.`;
            shouldRetry = true;
            retryDelay = 600;
        }
        
        // Add more context to error message
        errorMessage += ` (Error: ${event.error})`;
        
        if (this.onErrorCallback) {
          this.onErrorCallback(errorMessage);
        }
        
        // Auto-retry for recoverable errors (like your JS code)
        if (shouldRetry) {
          console.log(`🔄 Attempting auto-recovery in ${retryDelay}ms...`);
          setTimeout(() => {
            if (this.recognition && this.recognitionState === 'inactive') {
              try {
                console.log('🎤 Auto-restarting speech recognition...');
                this.recognitionState = 'starting';
                this.isListening = true;
                this.recognition.start();
                console.log('✅ Auto-restart successful');
              } catch (retryError) {
                console.error('❌ Auto-restart failed:', retryError);
                this.recognitionState = 'inactive';
                this.isListening = false;
              }
            }
          }, retryDelay);
        }
      };

      this.recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        let confidence = 0;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          confidence = event.results[i][0].confidence;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        const result: TranscriptionResult = {
          text: finalTranscript || interimTranscript,
          confidence: confidence,
          isFinal: !!finalTranscript,
          language: this.recognition.lang
        };

        if (this.onTranscriptionCallback) {
          this.onTranscriptionCallback(result);
        }
      };

      this.recognition.onend = () => {
        console.log('🔇 Speech recognition ended');
        this.recognitionState = 'inactive';
        this.isListening = false;
        
        // Auto-restart if we should be listening (like your JS code)
        if (this.recognition && this.recognitionState === 'inactive') {
          console.log('🔄 Auto-restarting speech recognition...');
          setTimeout(() => {
            try {
              this.recognitionState = 'starting';
              this.isListening = true;
              this.recognition.start();
              console.log('✅ Auto-restart successful');
            } catch (error) {
              console.error('❌ Auto-restart failed:', error);
              this.recognitionState = 'inactive';
              this.isListening = false;
            }
          }, 100);
        }
      };

      this.recognition.onstart = () => {
        console.log('🎤 Speech recognition started successfully');
        this.recognitionState = 'active';
        this.isListening = true;
        
        // Update UI to show listening
        if (this.onTranscriptionCallback) {
          this.onTranscriptionCallback({
            text: 'Listening...',
            confidence: 1.0,
            isFinal: false,
            language: this.recognition.lang
          });
        }
      };

      console.log('✅ Speech recognition initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize speech recognition:', error);
      if (this.onErrorCallback) {
        this.onErrorCallback('Failed to initialize speech recognition');
      }
    }
  }

  // Start live transcription with better language handling (inspired by your JS code)
  public startTranscription(language: 'en-US' | 'hi-IN' = 'en-US') {
    if (!this.recognition) {
      throw new Error('Speech recognition not available');
    }

    // Check if recognition is already running (like your JS code)
    if (this.isListening) {
      console.log('🎤 Speech recognition already running, skipping start');
      return;
    }

    // Stop any existing recognition gracefully
    if (this.recognitionState === 'active' || this.recognitionState === 'starting') {
      try {
        this.recognition.stop();
        console.log('🔄 Stopped existing recognition before restart');
      } catch (error) {
        console.warn('Warning stopping existing recognition:', error);
      }
    }

    // Set language with fallback (like your JS code)
    try {
      this.recognition.lang = language;
      console.log(`🎤 Starting speech recognition in ${language}`);
      this.recognitionState = 'starting';
      this.isListening = true;
      this.recognition.start();
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      this.recognitionState = 'inactive';
      this.isListening = false;
      
      // Try with English as fallback (like your JS code)
      if (language !== 'en-US') {
        console.log('🔄 Falling back to English...');
        try {
          this.recognition.lang = 'en-US';
          this.recognitionState = 'starting';
          this.isListening = true;
          this.recognition.start();
        } catch (fallbackError) {
          console.error('Fallback to English also failed:', fallbackError);
          throw fallbackError;
        }
      } else {
        throw error;
      }
    }
  }

  // Stop live transcription with proper state management (inspired by your JS code)
  public stopTranscription() {
    console.log('🔇 stopTranscription() called');
    
    if (this.recognition && (this.recognitionState === 'active' || this.recognitionState === 'starting')) {
      try {
        this.recognitionState = 'stopping';
        this.recognition.stop();
        console.log('✅ Speech recognition stop requested');
      } catch (error) {
        console.error('❌ Error stopping speech recognition:', error);
        this.recognitionState = 'inactive';
      }
    } else {
      this.recognitionState = 'inactive';
    }
    
    // Update state flags
    this.isListening = false;
    
    console.log('✅ Stop transcription completed');
  }

  // Set transcription callback
  public onTranscription(callback: (result: TranscriptionResult) => void) {
    this.onTranscriptionCallback = callback;
  }

  // Set error callback
  public onError(callback: (error: string) => void) {
    this.onErrorCallback = callback;
  }

  // Get AI response using Azure OpenAI (HTTP requests like your FastAPI)
  public async getAIResponse(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    userContext: any = {}
  ): Promise<string> {
    await this.initializeHTTPSession();

    const maxRetries = 3;
    const retryDelay = 2000; // 2 seconds

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        // Create system message with user context
        const systemMessage: ChatMessage = {
          role: 'system',
          content: `You are Asha, a caring AI health companion for elderly users. 
          
User Context:
- Name: ${userContext.name || 'User'}
- Age: ${userContext.age || 'Unknown'}
- Medical Conditions: ${userContext.medicalConditions?.join(', ') || 'None specified'}
- Preferred Language: ${userContext.preferredLanguage || 'Hindi'}

Guidelines:
- Be empathetic, caring, and patient
- Use simple, clear language
- Respond in ${userContext.preferredLanguage === 'hi' ? 'Hindi' : 'English'}
- Focus on health, medication reminders, and emotional support
- If user seems distressed, offer immediate help
- Always prioritize user safety and well-being

Current conversation context: ${JSON.stringify(conversationHistory.slice(-5))}`
        };

        const messages: ChatMessage[] = [
          systemMessage,
          ...conversationHistory.slice(-10), // Keep last 10 messages for context
          { role: 'user', content: userMessage }
        ];

        const headers = {
          'Content-Type': 'application/json',
          'api-key': this.voiceConfig.azureOpenAIKey
        };

        const data = {
          messages: messages,
          max_tokens: 500,
          temperature: 0.7,
          top_p: 0.9,
          frequency_penalty: 0.1,
          presence_penalty: 0.1
        };

        const url = `${this.voiceConfig.azureOpenAIEndpoint}openai/deployments/${this.voiceConfig.azureOpenAIDeploymentName}/chat/completions?api-version=2024-02-15-preview`;

        console.log(`🔄 Attempting Azure OpenAI API call (attempt ${attempt + 1}/${maxRetries})`);
        console.log(`🌐 URL: ${url}`);

        const response = await this.httpSession.post(url, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify(data)
        });

        if (response.ok) {
          const result = await response.json();
          
          if ('error' in result) {
            console.error(`❌ Azure OpenAI API Error: ${result['error']}`);
            if (attempt < maxRetries - 1) {
              console.log(`⏳ Retrying in ${retryDelay}ms...`);
              await new Promise(resolve => setTimeout(resolve, retryDelay));
              continue;
            }
            return "I apologize, but I'm experiencing technical difficulties. Could you please repeat that?";
          }

          if (!('choices' in result) || !result['choices']) {
            console.error(`❌ Unexpected response structure: ${result}`);
            if (attempt < maxRetries - 1) {
              console.log(`⏳ Retrying in ${retryDelay}ms...`);
              await new Promise(resolve => setTimeout(resolve, retryDelay));
              continue;
            }
            return "I'm sorry, I didn't catch that. Could you please say that again?";
          }

          console.log(`✅ Azure OpenAI API call successful`);
          return result['choices'][0]['message']['content'];
        } else {
          console.error(`❌ HTTP Error ${response.status}: ${await response.text()}`);
          if (attempt < maxRetries - 1) {
            console.log(`⏳ Retrying in ${retryDelay}ms...`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
            continue;
          }
        }
      } catch (error) {
        console.error(`❌ Error calling Azure OpenAI API (attempt ${attempt + 1}): ${error}`);
        if (attempt < maxRetries - 1) {
          console.log(`⏳ Retrying in ${retryDelay}ms...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          continue;
        }
      }
    }

    // All retries failed
    console.error(`❌ All ${maxRetries} attempts failed`);
    return "I'm experiencing some technical issues. Please try again in a moment.";
  }

  // Azure TTS for high-quality voice output (matching your FastAPI implementation)
  public async speakWithAzureTTS(
    text: string,
    options: TTSOptions
  ): Promise<string | null> {
    if (!this.voiceConfig.azureTTSKey || !this.voiceConfig.azureTTSRegion) {
      // Fallback to Web Speech API
      this.speakWithWebAPI(text, options);
      return null;
    }

    try {
      const ssml = this.generateSSML(text, options);
      
      const response = await fetch(
        `https://${this.voiceConfig.azureTTSRegion}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': this.voiceConfig.azureTTSKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3'
          },
          body: ssml
        }
      );

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioArrayBuffer = await audioBlob.arrayBuffer();
        const uint8Array = new Uint8Array(audioArrayBuffer);
        const audioData = btoa(String.fromCharCode.apply(null, Array.from(uint8Array)));
        
        console.log(`✅ Azure TTS successful: ${audioData.length} chars`);
        return audioData;
      } else {
        throw new Error(`Azure TTS request failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Azure TTS error:', error);
      // Fallback to Web Speech API
      this.speakWithWebAPI(text, options);
      return null;
    }
  }

  // Generate SSML for Azure TTS (matching your FastAPI voice mapping)
  private generateSSML(text: string, options: TTSOptions): string {
    const voiceMap = {
      'en-US': 'en-US-AriaNeural',
      'hi-IN': 'hi-IN-SwaraNeural',
      'fr-FR': 'fr-FR-DeniseNeural',
      'es-ES': 'es-ES-ElviraNeural',
      'pt-PT': 'pt-PT-RaquelNeural'
    };

    const voice = voiceMap[options.language] || voiceMap['hi-IN'];

    return `
      <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${options.language}">
        <voice name="${voice}">
          <prosody rate="${options.rate}" pitch="${options.pitch}" volume="${options.volume}">
            ${text}
          </prosody>
        </voice>
      </speak>
    `;
  }

  // Fallback to Web Speech API
  private speakWithWebAPI(text: string, options: TTSOptions): void {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.language;
      utterance.rate = options.rate;
      utterance.pitch = options.pitch;
      utterance.volume = options.volume;

      // Try to find appropriate voice
      const voices = speechSynthesis.getVoices();
      const preferredVoice = voices.find(voice => 
        voice.lang.includes(options.language.split('-')[0])
      );
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      speechSynthesis.speak(utterance);
    }
  }

  // Get available voices
  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if ('speechSynthesis' in window) {
      return speechSynthesis.getVoices();
    }
    return [];
  }

  // Check if service is ready
  public isReady(): boolean {
    return this.recognition !== null && this.voiceConfig.azureOpenAIKey !== '';
  }

  // Get service status
  public getStatus(): {
    openAI: boolean;
    speechRecognition: boolean;
    isListening: boolean;
  } {
    return {
      openAI: this.voiceConfig.azureOpenAIKey !== '',
      speechRecognition: this.recognition !== null,
      isListening: this.isListening
    };
  }
}

// Export singleton instance
let voiceServiceInstance: VoiceService | null = null;

export const initializeVoiceService = (config: VoiceConfig): VoiceService => {
  voiceServiceInstance = new VoiceService(config);
  return voiceServiceInstance;
};

export const getVoiceService = (): VoiceService => {
  if (!voiceServiceInstance) {
    throw new Error('Voice service not initialized');
  }
  return voiceServiceInstance;
};

// Azure Text-to-Speech Service
import { defaultAzureConfig } from '../config/azureConfig';

export interface TTSVoiceOptions {
  voice: string;
  rate?: string;
  pitch?: string;
  volume?: string;
}

export class AzureTTSService {
  private config = defaultAzureConfig;
  private currentAudio: HTMLAudioElement | null = null;

  async speak(text: string, language: 'en' | 'hi' = 'en'): Promise<void> {
    try {
      // Stop any current audio
      this.stop();

      // Use hi-IN-AartiNeural for both languages
      const voiceName = 'hi-IN-AartiNeural'; // High-quality Neural voice that works for both Hindi and English

      // Generate SSML with prosody settings
      const ssml = this.generateSSML(text, {
        voice: voiceName,
        rate: '0.85', // 85% speed for clarity
        pitch: '0%', // Normal pitch
        volume: '100%' // Full volume
      });

      console.log('🔊 Speaking with Azure TTS using:', voiceName);

      // Note: Azure TTS requires a subscription key which we don't have yet
      // For now, we'll use Web Speech API but with better voice selection
      
      // Fallback to enhanced Web Speech API
      this.speakWithWebSpeech(text, language);
    } catch (error) {
      console.error('Azure TTS error:', error);
      // Fallback to Web Speech API
      this.speakWithWebSpeech(text, language);
    }
  }

  async speakWithAzureTTS(text: string, options: TTSVoiceOptions): Promise<string | null> {
    if (!this.config.tts?.apiKey || !this.config.tts?.region) {
      console.warn('Azure TTS credentials not configured, using Web Speech API');
      return null;
    }

    try {
      const ssml = this.generateSSML(text, options);
      
      const response = await fetch(
        `https://${this.config.tts.region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': this.config.tts.apiKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3'
          },
          body: ssml
        }
      );

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        // Play the audio
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
        };
        
        this.currentAudio = audio;
        await audio.play();
        return audioUrl;
      } else {
        throw new Error(`Azure TTS request failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Azure TTS error:', error);
      // Fallback to Web Speech API
      this.speakWithWebSpeech(text, 'en');
      return null;
    }
  }

  private generateSSML(text: string, options: TTSVoiceOptions): string {
    const { voice, rate = '0.85', pitch = '0%', volume = '100%' } = options;
    
    return `<?xml version="1.0" encoding="utf-8"?>
<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="hi-IN">
  <voice name="${voice}">
    <prosody rate="${rate}" pitch="${pitch}" volume="${volume}">
      ${this.escapeSSML(text)}
    </prosody>
  </voice>
</speak>`;
  }

  private speakWithWebSpeech(text: string, language: 'en' | 'hi') {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Use Hindi language for both to get better voice
      utterance.lang = 'hi-IN';
      
      // Try to find hi-IN-AartiNeural or similar voice
      const voices = speechSynthesis.getVoices();
      let selectedVoice = null;
      
      // Priority: Find Aarti or similar Hindi neural voice
      selectedVoice = voices.find(v => 
        v.name.toLowerCase().includes('aarti') ||
        (v.name.toLowerCase().includes('hindi') && v.name.toLowerCase().includes('neural'))
      );
      
      // Fallback: Any Hindi voice
      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang.startsWith('hi'));
      }
      
      // Final fallback: Any clear voice
      if (!selectedVoice) {
        selectedVoice = voices.find(v => 
          v.name.includes('Google') || 
          v.name.includes('Microsoft') ||
          v.name.includes('Natural')
        );
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log('✅ Using voice:', selectedVoice.name);
      }
      
      // Optimized settings for clarity
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      utterance.onstart = () => console.log('🔊 TTS started');
      utterance.onend = () => console.log('✅ TTS ended');
      utterance.onerror = (e) => console.error('❌ TTS error:', e.error);
      
      speechSynthesis.speak(utterance);
    }
  }

  private escapeSSML(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
  }
}

export const azureTTSService = new AzureTTSService();

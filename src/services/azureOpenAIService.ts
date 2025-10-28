// Azure OpenAI Chat Service
import { defaultAzureConfig } from '../config/azureConfig';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatContext {
  medications: any[];
  meals: any[];
  healthStats: any[];
  preferredLanguage: 'en' | 'hi';
}

class AzureOpenAIService {
  private config = defaultAzureConfig;
  private apiVersion = '2024-12-01-preview'; // Updated to match your API version

  async getChatResponse(
    userMessage: string,
    conversationHistory: ChatMessage[],
    context: ChatContext
  ): Promise<string> {
    try {
      // Construct system message with user context
      const systemMessage: ChatMessage = {
        role: 'system',
        content: `You are Asha, a caring AI health companion for elderly users.

User Context:
- Current medications: ${context.medications.map(m => `${m.name} (${m.dosage})`).join(', ')}
- Today's meals: ${context.meals.map(m => m.name).join(', ')}
- Health readings: ${context.healthStats.length > 0 ? 'Available' : 'No recent readings'}
- Preferred Language: ${context.preferredLanguage === 'hi' ? 'Hindi' : 'English'}

Guidelines:
- Be empathetic, caring, and patient
- Use simple, clear language appropriate for elderly users
- Respond in ${context.preferredLanguage === 'hi' ? 'Hindi' : 'English'}
- Focus on health, medication reminders, and emotional support
- If the user seems distressed or mentions emergency, offer immediate help
- Always prioritize user safety and well-being
- Be encouraging and supportive
- Help with medication reminders and health tracking`
      };

      const messages: ChatMessage[] = [
        systemMessage,
        ...conversationHistory.slice(-10),
        { role: 'user', content: userMessage }
      ];

      const url = `${this.config.openAI.endpoint}/openai/deployments/${this.config.openAI.deploymentName}/chat/completions?api-version=${this.apiVersion}`;

      console.log('🔍 Calling Azure OpenAI with URL:', url);
      console.log('📝 Request body:', JSON.stringify({ messages, max_tokens: 800, temperature: 0.7, top_p: 0.95 }, null, 2));

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.config.openAI.apiKey
        },
        body: JSON.stringify({
          messages: messages,
          max_tokens: 800,
          temperature: 0.7,
          top_p: 0.95
        })
      });

      console.log('📊 Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Azure OpenAI API error:', errorText);
        throw new Error(`API request failed: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Response received:', result);

      if (result.choices && result.choices.length > 0) {
        return result.choices[0].message.content;
      }

      throw new Error('No response from AI');
    } catch (error) {
      console.error('❌ Error calling Azure OpenAI:', error);
      console.error('Error details:', error instanceof Error ? error.message : String(error));
      // Fallback response
      return context.preferredLanguage === 'hi'
        ? 'मुझे क्षमा करें, मुझे कुछ तकनीकी समस्याओं का सामना करना पड़ रहा है। कृपया पुनः प्रयास करें।'
        : "I apologize, I'm experiencing some technical difficulties. Please try again.";
    }
  }
}

export const azureOpenAIService = new AzureOpenAIService();

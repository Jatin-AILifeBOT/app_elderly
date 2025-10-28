// Environment Configuration for Azure Services
export interface AzureConfig {
  openAI: {
    endpoint: string;
    apiKey: string;
    deploymentName: string;
  };
  speech?: {
    apiKey: string;
    region: string;
  };
  tts?: {
    apiKey: string;
    region: string;
  };
}

// Default configuration
export const defaultAzureConfig: AzureConfig = {
  openAI: {
    endpoint: process.env.REACT_APP_AZURE_OPENAI_ENDPOINT || '',
    apiKey: process.env.REACT_APP_AZURE_OPENAI_API_KEY || '',
    deploymentName: process.env.REACT_APP_AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4o'
  },
  speech: {
    apiKey: process.env.REACT_APP_AZURE_SPEECH_KEY || '',
    region: process.env.REACT_APP_AZURE_SPEECH_REGION || 'centralindia'
  },
  tts: {
    apiKey: process.env.REACT_APP_AZURE_SPEECH_KEY || '',
    region: process.env.REACT_APP_AZURE_SPEECH_REGION || 'centralindia'
  }
};

// Validate configuration
export const validateAzureConfig = (config: AzureConfig): boolean => {
  if (!config.openAI.endpoint || !config.openAI.apiKey || !config.openAI.deploymentName) {
    console.error('Azure OpenAI configuration is incomplete');
    return false;
  }
  
  if (config.openAI.endpoint.includes('your-resource') || config.openAI.apiKey.includes('your-api-key')) {
    console.warn('Using placeholder Azure OpenAI configuration');
    return false;
  }
  
  return true;
};

// Get configuration from environment or localStorage
export const getAzureConfig = (): AzureConfig => {
  // Try to get from localStorage first (for user customization)
  const savedConfig = localStorage.getItem('azureConfig');
  if (savedConfig) {
    try {
      return JSON.parse(savedConfig);
    } catch (error) {
      console.error('Failed to parse saved Azure config:', error);
    }
  }
  
  return defaultAzureConfig;
};

// Save configuration to localStorage
export const saveAzureConfig = (config: AzureConfig): void => {
  localStorage.setItem('azureConfig', JSON.stringify(config));
};

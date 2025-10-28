// LLM Suggestions Component
import React, { useState } from 'react';
import { LLMHealthSuggestion, HealthInsight } from '../types/healthMonitoring';
import { format } from 'date-fns';

interface LLMSuggestionsProps {
  suggestions: LLMHealthSuggestion[];
  insights: HealthInsight[];
  isLoading: boolean;
}

const LLMSuggestions: React.FC<LLMSuggestionsProps> = ({ suggestions, insights, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'insights'>('suggestions');

  const getPriorityColor = (priority: string): string => {
    const colors: Record<string, string> = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#dc2626'
    };
    return colors[priority] || '#6b7280';
  };

  const getPriorityEmoji = (priority: string): string => {
    const emojis: Record<string, string> = {
      low: '🟢',
      medium: '🟡',
      high: '🟠',
      critical: '🔴'
    };
    return emojis[priority] || '⚪';
  };

  const getTypeEmoji = (type: string): string => {
    const emojis: Record<string, string> = {
      warning: '⚠️',
      suggestion: '💡',
      positive: '✅',
      alert: '🚨'
    };
    return emojis[type] || '📝';
  };

  const getCategoryEmoji = (category: string): string => {
    const emojis: Record<string, string> = {
      diet: '🥗',
      exercise: '🏃',
      medication: '💊',
      lifestyle: '🌱',
      medical: '🏥',
      blood_pressure: '🩺',
      heart_rate: '❤️',
      sugar_level: '🍯',
      weight: '⚖️',
      mood: '😊',
      general: '📊'
    };
    return emojis[category] || '📝';
  };

  const tabStyle = (tab: string) => ({
    background: activeTab === tab ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'transparent',
    color: activeTab === tab ? 'white' : '#6b7280',
    border: activeTab === tab ? 'none' : '2px solid #e5e7eb',
    borderRadius: '12px',
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: activeTab === tab ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
  });

  if (isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 20px'
        }} />
        <p style={{ fontSize: '18px', color: '#6b7280' }}>Loading AI insights...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '10px'
        }}>
          🤖 AI Health Insights
        </h2>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0
        }}>
          Personalized suggestions powered by real-time health data analysis
        </p>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '30px',
        background: '#f8fafc',
        borderRadius: '15px',
        padding: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        border: '2px solid #e2e8f0'
      }}>
        <button style={tabStyle('suggestions')} onClick={() => setActiveTab('suggestions')}>
          💡 AI Suggestions ({suggestions.length})
        </button>
        <button style={tabStyle('insights')} onClick={() => setActiveTab('insights')}>
          📊 Health Insights ({insights.length})
        </button>
      </div>

      {/* Suggestions Tab */}
      {activeTab === 'suggestions' && (
        <div>
          {suggestions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>🤖</div>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                No AI Suggestions Yet
              </h3>
              <p style={{ fontSize: '16px', color: '#6b7280' }}>
                Add more health entries to get personalized AI recommendations!
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '2px solid #e5e7eb',
                    borderRadius: '15px',
                    padding: '25px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{getCategoryEmoji(suggestion.category)}</span>
                      <div>
                        <h3 style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: '#1f2937',
                          margin: '0 0 5px 0'
                        }}>
                          {suggestion.suggestion}
                        </h3>
                        <p style={{
                          fontSize: '14px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          {format(suggestion.timestamp, 'MMM dd, yyyy hh:mm a')}
                        </p>
                      </div>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: `${getPriorityColor(suggestion.priority)}20`,
                      padding: '6px 12px',
                      borderRadius: '20px',
                      border: `2px solid ${getPriorityColor(suggestion.priority)}30`
                    }}>
                      <span style={{ fontSize: '16px' }}>{getPriorityEmoji(suggestion.priority)}</span>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: getPriorityColor(suggestion.priority),
                        textTransform: 'uppercase'
                      }}>
                        {suggestion.priority}
                      </span>
                    </div>
                  </div>

                  <div style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '15px',
                    marginBottom: '15px'
                  }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#374151',
                      margin: '0 0 8px 0'
                    }}>
                      🤔 Reasoning
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      margin: 0,
                      lineHeight: '1.5'
                    }}>
                      {suggestion.reasoning}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        fontWeight: '600'
                      }}>
                        Confidence: {suggestion.confidence}%
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        Category: {suggestion.category.replace('_', ' ')}
                      </span>
                    </div>
                    {suggestion.actionable && (
                      <button style={{
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}>
                        Take Action
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Insights Tab */}
      {activeTab === 'insights' && (
        <div>
          {insights.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>📊</div>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                No Health Insights Yet
              </h3>
              <p style={{ fontSize: '16px', color: '#6b7280' }}>
                Add health entries to get automatic health insights!
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  style={{
                    background: insight.type === 'warning' || insight.type === 'alert' 
                      ? 'linear-gradient(135deg, #fef2f2, #fecaca)' 
                      : insight.type === 'positive'
                      ? 'linear-gradient(135deg, #f0fdf4, #bbf7d0)'
                      : 'linear-gradient(135deg, #ffffff, #f8fafc)',
                    border: insight.type === 'warning' || insight.type === 'alert'
                      ? '2px solid #ef4444'
                      : insight.type === 'positive'
                      ? '2px solid #22c55e'
                      : '2px solid #e5e7eb',
                    borderRadius: '15px',
                    padding: '25px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>{getTypeEmoji(insight.type)}</span>
                      <div>
                        <h3 style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          color: insight.type === 'warning' || insight.type === 'alert' ? '#991b1b' : insight.type === 'positive' ? '#166534' : '#1f2937',
                          margin: '0 0 5px 0'
                        }}>
                          {insight.title}
                        </h3>
                        <p style={{
                          fontSize: '14px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          {format(insight.timestamp, 'MMM dd, yyyy hh:mm a')}
                        </p>
                      </div>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: `${getPriorityColor(insight.severity)}20`,
                      padding: '6px 12px',
                      borderRadius: '20px',
                      border: `2px solid ${getPriorityColor(insight.severity)}30`
                    }}>
                      <span style={{ fontSize: '16px' }}>{getPriorityEmoji(insight.severity)}</span>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: getPriorityColor(insight.severity),
                        textTransform: 'uppercase'
                      }}>
                        {insight.severity}
                      </span>
                    </div>
                  </div>

                  <p style={{
                    fontSize: '16px',
                    color: insight.type === 'warning' || insight.type === 'alert' ? '#7f1d1d' : insight.type === 'positive' ? '#15803d' : '#6b7280',
                    margin: '0 0 15px 0',
                    lineHeight: '1.5'
                  }}>
                    {insight.message}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}>
                      Category: {getCategoryEmoji(insight.category)} {insight.category.replace('_', ' ')}
                    </span>
                    {insight.actionable && insight.actionText && (
                      <button style={{
                        background: insight.type === 'warning' || insight.type === 'alert'
                          ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                          : insight.type === 'positive'
                          ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                          : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}>
                        {insight.actionText}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Real-time Indicator */}
      <div style={{
        background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
        border: '2px solid #a7f3d0',
        borderRadius: '15px',
        padding: '20px',
        marginTop: '30px',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{
            width: '8px',
            height: '8px',
            background: '#10b981',
            borderRadius: '50%',
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534' }}>
            AI Analysis Active
          </span>
        </div>
        <p style={{ fontSize: '14px', color: '#15803d', margin: 0 }}>
          Your health data is continuously analyzed to provide personalized insights and suggestions
        </p>
      </div>

      {/* CSS Animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}
      </style>
    </div>
  );
};

export default LLMSuggestions;

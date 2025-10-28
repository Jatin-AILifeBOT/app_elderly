// Health Monitoring Dashboard Component
import React, { useState, useEffect } from 'react';
import { useHealthMonitoring } from '../hooks/useHealthMonitoring';
import { HealthEntry, MoodType, CalendarFilter as CalendarFilterType } from '../types/healthMonitoring';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import HealthInputForm from './HealthInputForm';
import HealthHistory from './HealthHistory';
import HealthAnalytics from './HealthAnalytics';
import HealthStatistics from './HealthStatistics';
import CalendarFilter from './CalendarFilter';
import LLMSuggestions from './LLMSuggestions';

const HealthMonitoringDashboard: React.FC = () => {
  const {
    entries,
    insights,
    suggestions,
    isLoading,
    lastUpdated,
    addHealthEntry,
    getHealthEntries,
    getHealthStatistics,
    getChartData,
    getMoodChartData,
    getInsights,
    getLLMSuggestions
  } = useHealthMonitoring();

  const [activeTab, setActiveTab] = useState<'input' | 'history' | 'analytics' | 'statistics' | 'suggestions'>('input');
  const [calendarFilter, setCalendarFilter] = useState<CalendarFilterType>({
    startDate: subDays(new Date(), 30),
    endDate: new Date()
  });

  const handleAddEntry = async (entryData: Omit<HealthEntry, 'id' | 'timestamp'>) => {
    try {
      await addHealthEntry(entryData);
      // Show success message
      console.log('Health entry added successfully');
    } catch (error) {
      console.error('Error adding health entry:', error);
    }
  };

  const handleCalendarFilterChange = (filter: CalendarFilterType) => {
    setCalendarFilter(filter);
  };

  const getTabStyle = (tab: string) => ({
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

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
        padding: '30px',
        borderRadius: '0 0 25px 25px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        borderBottom: '3px solid #e2e8f0',
        marginBottom: '30px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>💚</div>
          <h1 style={{
            fontSize: '42px',
            fontWeight: '900',
            background: 'linear-gradient(135deg, #059669, #10b981)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Smart Health Insight Tracker
          </h1>
          <p style={{
            fontSize: '20px',
            color: '#64748b',
            margin: '0 0 20px 0',
            fontWeight: '500'
          }}>
            Real-time Health Monitoring with AI-Powered Insights
          </p>
          
          {/* Real-time indicator */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ecfdf5',
            padding: '8px 16px',
            borderRadius: '20px',
            border: '2px solid #a7f3d0'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              background: '#10b981',
              borderRadius: '50%',
              animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontSize: '14px', color: '#059669', fontWeight: '600' }}>
              Live Updates • Last updated: {format(lastUpdated, 'HH:mm:ss')}
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 30px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Calendar Filter */}
        <div style={{ marginBottom: '30px' }}>
          <CalendarFilter
            filter={calendarFilter}
            onFilterChange={handleCalendarFilterChange}
          />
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
          <button style={getTabStyle('input')} onClick={() => setActiveTab('input')}>
            📝 Add Entry
          </button>
          <button style={getTabStyle('history')} onClick={() => setActiveTab('history')}>
            📋 History
          </button>
          <button style={getTabStyle('analytics')} onClick={() => setActiveTab('analytics')}>
            📊 Analytics
          </button>
          <button style={getTabStyle('statistics')} onClick={() => setActiveTab('statistics')}>
            📈 Statistics
          </button>
          <button style={getTabStyle('suggestions')} onClick={() => setActiveTab('suggestions')}>
            🤖 AI Insights
          </button>
        </div>

        {/* Tab Content */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '2px solid #e2e8f0',
          overflow: 'hidden'
        }}>
          {activeTab === 'input' && (
            <HealthInputForm
              onSubmit={handleAddEntry}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'history' && (
            <HealthHistory
              entries={getHealthEntries(calendarFilter.startDate, calendarFilter.endDate)}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'analytics' && (
            <HealthAnalytics
              chartData={getChartData(calendarFilter.startDate, calendarFilter.endDate)}
              moodData={getMoodChartData()}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'statistics' && (
            <HealthStatistics
              statistics={getHealthStatistics(calendarFilter.startDate, calendarFilter.endDate)}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'suggestions' && (
            <LLMSuggestions
              suggestions={getLLMSuggestions()}
              insights={getInsights()}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Quick Stats Footer */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginTop: '30px',
          marginBottom: '30px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            border: '2px solid #f59e0b',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#92400e', margin: '0 0 5px 0' }}>
              Total Entries
            </h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#b45309', margin: 0 }}>
              {entries.length}
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
            border: '2px solid #3b82f6',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎯</div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1e40af', margin: '0 0 5px 0' }}>
              AI Suggestions
            </h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>
              {suggestions.length}
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
            border: '2px solid #ec4899',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>💡</div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#be185d', margin: '0 0 5px 0' }}>
              Health Insights
            </h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#db2777', margin: 0 }}>
              {insights.length}
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
            border: '2px solid #22c55e',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#166534', margin: '0 0 5px 0' }}>
              Real-time Updates
            </h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
              Live
            </p>
          </div>
        </div>
      </div>

      {/* CSS Animation */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}
      </style>
    </div>
  );
};

export default HealthMonitoringDashboard;

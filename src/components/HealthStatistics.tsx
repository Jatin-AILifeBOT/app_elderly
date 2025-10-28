// Health Statistics Component
import React from 'react';
import { HealthStatistics as HealthStatisticsType } from '../types/healthMonitoring';

interface HealthStatisticsProps {
  statistics: HealthStatisticsType;
  isLoading: boolean;
}

const HealthStatistics: React.FC<HealthStatisticsProps> = ({ statistics, isLoading }) => {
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
        <p style={{ fontSize: '18px', color: '#6b7280' }}>Loading statistics...</p>
      </div>
    );
  }

  if (statistics.totalEntries === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>📈</div>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
          No Statistics Available
        </h3>
        <p style={{ fontSize: '16px', color: '#6b7280' }}>
          Add some health entries to see your statistics!
        </p>
      </div>
    );
  }

  const getMoodEmoji = (mood: string): string => {
    const moodEmojis: Record<string, string> = {
      happy: '😊',
      neutral: '😐',
      sad: '😢',
      stressed: '😰',
      anxious: '😟',
      excited: '🤩',
      calm: '😌',
      energetic: '⚡'
    };
    return moodEmojis[mood] || '😐';
  };

  const getBPStatus = (systolic: number, diastolic: number): { status: string; color: string } => {
    if (systolic >= 140 || diastolic >= 90) {
      return { status: 'High', color: '#ef4444' };
    } else if (systolic >= 120 || diastolic >= 80) {
      return { status: 'Elevated', color: '#f59e0b' };
    } else if (systolic >= 90 || diastolic >= 60) {
      return { status: 'Normal', color: '#10b981' };
    } else {
      return { status: 'Low', color: '#3b82f6' };
    }
  };

  return (
    <div style={{ padding: '40px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '10px'
        }}>
          📈 Health Statistics
        </h2>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0
        }}>
          Comprehensive overview of your health metrics
        </p>
      </div>

      {/* Summary Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '25px',
        marginBottom: '40px'
      }}>
        {/* Total Entries */}
        <div style={{
          background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
          border: '3px solid #3b82f6',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(59, 130, 246, 0.2)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>📊</div>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e40af', margin: '0 0 10px 0' }}>
            Total Entries
          </h3>
          <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>
            {statistics.totalEntries}
          </p>
        </div>

        {/* Average BP */}
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
          border: '3px solid #ef4444',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(239, 68, 68, 0.2)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>🩺</div>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
            Average BP
          </h3>
          <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
            {statistics.averageBP.systolic.toFixed(0)}/{statistics.averageBP.diastolic.toFixed(0)}
          </p>
          <p style={{ fontSize: '14px', color: '#7f1d1d', margin: '5px 0 0 0' }}>
            mmHg
          </p>
        </div>

        {/* Average Heart Rate */}
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
          border: '3px solid #f87171',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(248, 113, 113, 0.2)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>❤️</div>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
            Avg Heart Rate
          </h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
            {statistics.averageHeartRate.toFixed(0)}
          </p>
          <p style={{ fontSize: '14px', color: '#7f1d1d', margin: '5px 0 0 0' }}>
            bpm
          </p>
        </div>

        {/* Most Common Mood */}
        <div style={{
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          border: '3px solid #f59e0b',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          boxShadow: '0 8px 25px rgba(245, 158, 11, 0.2)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>😊</div>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#92400e', margin: '0 0 10px 0' }}>
            Most Common Mood
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <span style={{ fontSize: '32px' }}>{getMoodEmoji(statistics.mostCommonMood)}</span>
            <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#b45309', textTransform: 'capitalize' }}>
              {statistics.mostCommonMood}
            </span>
          </div>
        </div>
      </div>

      {/* Blood Pressure Range */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '2px solid #e5e7eb',
        borderRadius: '20px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '25px',
          textAlign: 'center'
        }}>
          🩺 Blood Pressure Range
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {/* Highest BP */}
          <div style={{
            background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
            border: '2px solid #ef4444',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
              Highest Reading
            </h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626', margin: '0 0 5px 0' }}>
              {statistics.highestBP.systolic}/{statistics.highestBP.diastolic}
            </p>
            <p style={{ fontSize: '12px', color: '#7f1d1d', margin: 0 }}>
              {new Date(statistics.highestBP.date).toLocaleDateString()}
            </p>
          </div>

          {/* Lowest BP */}
          <div style={{
            background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
            border: '2px solid #3b82f6',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e40af', margin: '0 0 10px 0' }}>
              Lowest Reading
            </h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb', margin: '0 0 5px 0' }}>
              {statistics.lowestBP.systolic}/{statistics.lowestBP.diastolic}
            </p>
            <p style={{ fontSize: '12px', color: '#1e3a8a', margin: 0 }}>
              {new Date(statistics.lowestBP.date).toLocaleDateString()}
            </p>
          </div>

          {/* Average BP Status */}
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #bbf7d0)',
            border: '2px solid #22c55e',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', margin: '0 0 10px 0' }}>
              Average Status
            </h4>
            <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a', margin: '0 0 5px 0' }}>
              {getBPStatus(statistics.averageBP.systolic, statistics.averageBP.diastolic).status}
            </p>
            <p style={{ fontSize: '12px', color: '#15803d', margin: 0 }}>
              Based on average readings
            </p>
          </div>
        </div>
      </div>

      {/* Other Metrics */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '2px solid #e5e7eb',
        borderRadius: '20px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '25px',
          textAlign: 'center'
        }}>
          📊 Additional Metrics
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {/* Average Sugar Level */}
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            border: '2px solid #f59e0b',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#92400e', margin: '0 0 10px 0' }}>
              Avg Sugar Level
            </h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#b45309', margin: 0 }}>
              {statistics.averageSugarLevel.toFixed(0)}
            </p>
            <p style={{ fontSize: '12px', color: '#a16207', margin: '5px 0 0 0' }}>
              mg/dL
            </p>
          </div>

          {/* Average Weight */}
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #bbf7d0)',
            border: '2px solid #22c55e',
            borderRadius: '15px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', margin: '0 0 10px 0' }}>
              Average Weight
            </h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
              {statistics.averageWeight.toFixed(1)}
            </p>
            <p style={{ fontSize: '12px', color: '#15803d', margin: '5px 0 0 0' }}>
              kg
            </p>
          </div>
        </div>
      </div>

      {/* Mood Distribution */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '2px solid #e5e7eb',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '25px',
          textAlign: 'center'
        }}>
          😊 Mood Distribution
        </h3>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '15px'
        }}>
          {Object.entries(statistics.moodDistribution).map(([mood, count]) => {
            const percentage = statistics.totalEntries > 0 ? (count / statistics.totalEntries) * 100 : 0;
            return (
              <div
                key={mood}
                style={{
                  background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                  border: '2px solid #f59e0b',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                  {getMoodEmoji(mood)}
                </div>
                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#92400e', margin: '0 0 5px 0', textTransform: 'capitalize' }}>
                  {mood}
                </h4>
                <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#b45309', margin: '0 0 3px 0' }}>
                  {count}
                </p>
                <p style={{ fontSize: '12px', color: '#a16207', margin: 0 }}>
                  {percentage.toFixed(1)}%
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* CSS Animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default HealthStatistics;

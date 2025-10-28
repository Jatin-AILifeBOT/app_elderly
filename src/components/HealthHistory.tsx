// Health History Component
import React, { useState } from 'react';
import { HealthEntry } from '../types/healthMonitoring';
import { format } from 'date-fns';

interface HealthHistoryProps {
  entries: HealthEntry[];
  isLoading: boolean;
}

const HealthHistory: React.FC<HealthHistoryProps> = ({ entries, isLoading }) => {
  const [selectedEntry, setSelectedEntry] = useState<HealthEntry | null>(null);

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

  const getHeartRateStatus = (heartRate: number): { status: string; color: string } => {
    if (heartRate > 100) {
      return { status: 'High', color: '#ef4444' };
    } else if (heartRate < 60) {
      return { status: 'Low', color: '#3b82f6' };
    } else {
      return { status: 'Normal', color: '#10b981' };
    }
  };

  const getSugarLevelStatus = (sugarLevel: number): { status: string; color: string } => {
    if (sugarLevel > 140) {
      return { status: 'High', color: '#ef4444' };
    } else if (sugarLevel < 70) {
      return { status: 'Low', color: '#3b82f6' };
    } else {
      return { status: 'Normal', color: '#10b981' };
    }
  };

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
        <p style={{ fontSize: '18px', color: '#6b7280' }}>Loading health history...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>📋</div>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
          No Health Entries Yet
        </h3>
        <p style={{ fontSize: '16px', color: '#6b7280' }}>
          Start tracking your health by adding your first entry!
        </p>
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
          📋 Health History
        </h2>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0
        }}>
          {entries.length} entries found
        </p>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {entries.map((entry) => {
          const bpStatus = getBPStatus(entry.bloodPressure.systolic, entry.bloodPressure.diastolic);
          const hrStatus = getHeartRateStatus(entry.heartRate);
          const sugarStatus = getSugarLevelStatus(entry.sugarLevel);

          return (
            <div
              key={entry.id}
              onClick={() => setSelectedEntry(entry)}
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                border: '2px solid #e5e7eb',
                borderRadius: '15px',
                padding: '25px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.1)';
                e.currentTarget.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h3 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#1f2937',
                    margin: '0 0 5px 0'
                  }}>
                    {format(entry.timestamp, 'MMM dd, yyyy')}
                  </h3>
                  <p style={{
                    fontSize: '16px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {format(entry.timestamp, 'hh:mm a')}
                  </p>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#f3f4f6',
                  padding: '8px 12px',
                  borderRadius: '20px'
                }}>
                  <span style={{ fontSize: '24px' }}>{getMoodEmoji(entry.mood)}</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151', textTransform: 'capitalize' }}>
                    {entry.mood}
                  </span>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '20px'
              }}>
                {/* Blood Pressure */}
                <div style={{
                  background: '#fef2f2',
                  border: '2px solid #fecaca',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>🩺</div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 5px 0' }}>
                    Blood Pressure
                  </h4>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#dc2626', margin: '0 0 5px 0' }}>
                    {entry.bloodPressure.systolic}/{entry.bloodPressure.diastolic}
                  </p>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: bpStatus.color,
                    background: `${bpStatus.color}20`,
                    padding: '4px 8px',
                    borderRadius: '6px'
                  }}>
                    {bpStatus.status}
                  </span>
                </div>

                {/* Heart Rate */}
                <div style={{
                  background: '#fef2f2',
                  border: '2px solid #fecaca',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>❤️</div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 5px 0' }}>
                    Heart Rate
                  </h4>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#dc2626', margin: '0 0 5px 0' }}>
                    {entry.heartRate} bpm
                  </p>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: hrStatus.color,
                    background: `${hrStatus.color}20`,
                    padding: '4px 8px',
                    borderRadius: '6px'
                  }}>
                    {hrStatus.status}
                  </span>
                </div>

                {/* Sugar Level */}
                <div style={{
                  background: '#fef2f2',
                  border: '2px solid #fecaca',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>🍯</div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 5px 0' }}>
                    Sugar Level
                  </h4>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#dc2626', margin: '0 0 5px 0' }}>
                    {entry.sugarLevel} mg/dL
                  </p>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: sugarStatus.color,
                    background: `${sugarStatus.color}20`,
                    padding: '4px 8px',
                    borderRadius: '6px'
                  }}>
                    {sugarStatus.status}
                  </span>
                </div>

                {/* Weight */}
                <div style={{
                  background: '#f0fdf4',
                  border: '2px solid #bbf7d0',
                  borderRadius: '12px',
                  padding: '15px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚖️</div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#166534', margin: '0 0 5px 0' }}>
                    Weight
                  </h4>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
                    {entry.weight} kg
                  </p>
                </div>
              </div>

              {entry.notes && (
                <div style={{
                  marginTop: '20px',
                  padding: '15px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', margin: '0 0 8px 0' }}>
                    📝 Notes
                  </h4>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    {entry.notes}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '30px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            position: 'relative'
          }}>
            <button
              onClick={() => setSelectedEntry(null)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '35px',
                height: '35px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '18px'
              }}
            >
              ×
            </button>

            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              paddingRight: '40px'
            }}>
              Health Entry Details
            </h3>

            <div style={{ marginBottom: '20px' }}>
              <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#374151', margin: '0 0 5px 0' }}>
                {format(selectedEntry.timestamp, 'EEEE, MMMM dd, yyyy')}
              </p>
              <p style={{ fontSize: '16px', color: '#6b7280', margin: 0 }}>
                {format(selectedEntry.timestamp, 'hh:mm a')}
              </p>
            </div>

            <div style={{ display: 'grid', gap: '15px' }}>
              <div style={{
                background: '#fef2f2',
                border: '2px solid #fecaca',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
                  🩺 Blood Pressure
                </h4>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
                  {selectedEntry.bloodPressure.systolic}/{selectedEntry.bloodPressure.diastolic} mmHg
                </p>
              </div>

              <div style={{
                background: '#fef2f2',
                border: '2px solid #fecaca',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
                  ❤️ Heart Rate
                </h4>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
                  {selectedEntry.heartRate} bpm
                </p>
              </div>

              <div style={{
                background: '#fef2f2',
                border: '2px solid #fecaca',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 10px 0' }}>
                  🍯 Blood Sugar
                </h4>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
                  {selectedEntry.sugarLevel} mg/dL
                </p>
              </div>

              <div style={{
                background: '#f0fdf4',
                border: '2px solid #bbf7d0',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', margin: '0 0 10px 0' }}>
                  ⚖️ Weight
                </h4>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
                  {selectedEntry.weight} kg
                </p>
              </div>

              <div style={{
                background: '#fef3c7',
                border: '2px solid #fde68a',
                borderRadius: '12px',
                padding: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#92400e', margin: '0 0 10px 0' }}>
                  😊 Mood
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{getMoodEmoji(selectedEntry.mood)}</span>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#b45309', textTransform: 'capitalize' }}>
                    {selectedEntry.mood}
                  </span>
                </div>
              </div>

              {selectedEntry.notes && (
                <div style={{
                  background: '#f8fafc',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '20px'
                }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#374151', margin: '0 0 10px 0' }}>
                    📝 Notes
                  </h4>
                  <p style={{ fontSize: '16px', color: '#6b7280', margin: 0 }}>
                    {selectedEntry.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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

export default HealthHistory;

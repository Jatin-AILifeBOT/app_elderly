// Comprehensive Health Tracking Component
import React, { useState } from 'react';
import HealthCalendar from './HealthCalendar';
import HealthSummaryDashboard from './HealthSummaryDashboard';
import { HealthEvent } from '../types/healthTracking';

interface HealthTrackingProps {
  activeTab: 'dashboard' | 'calendar' | 'events';
  onTabChange: (tab: 'dashboard' | 'calendar' | 'events') => void;
}

const HealthTracking: React.FC<HealthTrackingProps> = ({ activeTab, onTabChange }) => {
  const [selectedEvent, setSelectedEvent] = useState<HealthEvent | null>(null);

  const handleEventClick = (event: HealthEvent) => {
    setSelectedEvent(event);
  };

  const handleDateClick = (date: Date) => {
    console.log('Date clicked:', date);
    // You can add logic to show events for the selected date
  };

  const renderTabs = () => (
    <div style={{
      display: 'flex',
      background: '#f8fafc',
      borderRadius: '8px',
      padding: '4px',
      marginBottom: '20px'
    }}>
      {[
        { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
        { id: 'calendar', label: '📅 Calendar', icon: '📅' },
        { id: 'events', label: '📋 Events', icon: '📋' }
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id as any)}
          style={{
            flex: 1,
            background: activeTab === tab.id ? 'white' : 'transparent',
            color: activeTab === tab.id ? '#1f2937' : '#6b7280',
            border: 'none',
            padding: '12px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: activeTab === tab.id ? 'bold' : 'normal',
            boxShadow: activeTab === tab.id ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  const renderEventDetails = () => {
    if (!selectedEvent) return null;

    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}>
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '15px',
          maxWidth: '500px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, color: '#1f2937' }}>Event Details</h2>
            <button
              onClick={() => setSelectedEvent(null)}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              ❌ Close
            </button>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#1f2937' }}>{selectedEvent.title}</h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <span style={{
                background: selectedEvent.type === 'meal' ? '#3b82f6' : 
                           selectedEvent.type === 'medicine' ? '#ef4444' : 
                           selectedEvent.type === 'appointment' ? '#10b981' : '#6b7280',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                {selectedEvent.type}
              </span>
              <span style={{
                background: selectedEvent.priority === 'high' ? '#ef4444' : 
                           selectedEvent.priority === 'medium' ? '#f59e0b' : '#22c55e',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                {selectedEvent.priority}
              </span>
              <span style={{
                background: selectedEvent.status === 'completed' ? '#22c55e' : 
                           selectedEvent.status === 'missed' ? '#ef4444' : '#6b7280',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                {selectedEvent.status}
              </span>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Schedule</h4>
            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
              <div style={{ marginBottom: '5px' }}>
                <strong>Scheduled:</strong> {selectedEvent.scheduledTime.toLocaleString()}
              </div>
              {selectedEvent.completedTime && (
                <div style={{ marginBottom: '5px' }}>
                  <strong>Completed:</strong> {selectedEvent.completedTime.toLocaleString()}
                </div>
              )}
            </div>
          </div>

          {selectedEvent.description && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Description</h4>
              <p style={{ margin: 0, color: '#6b7280' }}>{selectedEvent.description}</p>
            </div>
          )}

          {selectedEvent.notes && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Notes</h4>
              <p style={{ margin: 0, color: '#6b7280' }}>{selectedEvent.notes}</p>
            </div>
          )}

          {/* Type-specific details */}
          {selectedEvent.type === 'meal' && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Meal Details</h4>
              <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Type:</strong> {(selectedEvent as any).mealType}
                </div>
                {(selectedEvent as any).foodItems && (
                  <div style={{ marginBottom: '5px' }}>
                    <strong>Food Items:</strong> {(selectedEvent as any).foodItems.join(', ')}
                  </div>
                )}
                {(selectedEvent as any).calories && (
                  <div style={{ marginBottom: '5px' }}>
                    <strong>Calories:</strong> {(selectedEvent as any).calories}
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedEvent.type === 'medicine' && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Medicine Details</h4>
              <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Medicine:</strong> {(selectedEvent as any).medicineName}
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Dosage:</strong> {(selectedEvent as any).dosage}
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Frequency:</strong> {(selectedEvent as any).frequency}
                </div>
                {(selectedEvent as any).instructions && (
                  <div style={{ marginBottom: '5px' }}>
                    <strong>Instructions:</strong> {(selectedEvent as any).instructions}
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedEvent.type === 'appointment' && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Appointment Details</h4>
              <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px' }}>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Doctor:</strong> {(selectedEvent as any).doctorName}
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Specialty:</strong> {(selectedEvent as any).specialty}
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Location:</strong> {(selectedEvent as any).location}
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>Duration:</strong> {(selectedEvent as any).duration} minutes
                </div>
                {(selectedEvent as any).preparation && (
                  <div style={{ marginBottom: '5px' }}>
                    <strong>Preparation:</strong> {(selectedEvent as any).preparation.join(', ')}
                  </div>
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            {selectedEvent.status === 'scheduled' && (
              <>
                <button style={{
                  background: '#22c55e',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}>
                  ✅ Mark Completed
                </button>
                <button style={{
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}>
                  ❌ Mark Missed
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <HealthSummaryDashboard />;
      case 'calendar':
        return (
          <HealthCalendar
            onEventClick={handleEventClick}
            onDateClick={handleDateClick}
          />
        );
      case 'events':
        return (
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#1f2937' }}>All Events</h3>
            <p style={{ color: '#6b7280' }}>
              This section would show a comprehensive list of all health events with filtering and search capabilities.
            </p>
            <div style={{
              background: '#f8fafc',
              padding: '20px',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#6b7280'
            }}>
              📋 Events list view coming soon...
            </div>
          </div>
        );
      default:
        return <HealthSummaryDashboard />;
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ margin: '0 0 10px 0', color: '#1f2937', fontSize: '32px' }}>
          🏥 Health Tracking System
        </h1>
        <p style={{ margin: 0, color: '#6b7280', fontSize: '16px' }}>
          Comprehensive health monitoring with calendar integration, missed event tracking, and health summaries
        </p>
      </div>

      {renderTabs()}
      {renderContent()}
      {renderEventDetails()}
    </div>
  );
};

export default HealthTracking;

// Health Summary Dashboard Component
import React, { useState, useEffect } from 'react';
import { HealthSummary, HealthEvent } from '../types/healthTracking';
import { healthTrackingService } from '../services/healthTrackingService';

const HealthSummaryDashboard: React.FC = () => {
  const [todaySummary, setTodaySummary] = useState<HealthSummary | null>(null);
  const [weeklyTrends, setWeeklyTrends] = useState<{ date: Date; healthScore: number; completionRate: number }[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<HealthEvent[]>([]);
  const [missedEvents, setMissedEvents] = useState<HealthEvent[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month'>('week');

  useEffect(() => {
    loadHealthData();
  }, [timeRange]);

  const loadHealthData = () => {
    const today = new Date();
    
    // Today's summary
    const todayData = healthTrackingService.getHealthSummary(today);
    setTodaySummary(todayData);
    
    // Weekly/Monthly trends
    const trends = healthTrackingService.getHealthTrends(timeRange);
    setWeeklyTrends(trends);
    
    // Upcoming events
    const upcoming = healthTrackingService.getUpcomingEvents(7);
    setUpcomingEvents(upcoming);
    
    // Missed events (last 7 days)
    const weekAgo = new Date(today.getTime() - (7 * 24 * 60 * 60 * 1000));
    const missed = healthTrackingService.getMissedEvents(weekAgo, today);
    setMissedEvents(missed);
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return '#22c55e';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#ef4444';
  };

  const getHealthScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'meal': return '🍽️';
      case 'medicine': return '💊';
      case 'appointment': return '🏥';
      case 'exercise': return '🏃';
      case 'vital': return '📊';
      default: return '📅';
    }
  };

  const getEventPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#22c55e';
      default: return '#6b7280';
    }
  };

  const renderTodaySummary = () => {
    if (!todaySummary) return null;

    return (
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '24px' }}>Today's Health Summary</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {Math.round(todaySummary.healthScore)}
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Health Score</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              {getHealthScoreLabel(todaySummary.healthScore)}
            </div>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {Math.round(todaySummary.completionRate)}%
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Completion Rate</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              {todaySummary.completedEvents}/{todaySummary.totalEvents} events
            </div>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px', color: '#ef4444' }}>
              {todaySummary.missedEvents}
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Missed Events</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              {todaySummary.missedMeals} meals, {todaySummary.missedMedicines} medicines
            </div>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {todaySummary.totalEvents}
            </div>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Events</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              Scheduled for today
            </div>
          </div>
        </div>
        
        {/* Alerts */}
        {todaySummary.alerts.length > 0 && (
          <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>⚠️ Today's Alerts</h4>
            {todaySummary.alerts.map((alert, index) => (
              <div key={index} style={{ marginBottom: '5px', fontSize: '14px' }}>
                • {alert}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderHealthTrends = () => (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, color: '#1f2937' }}>Health Trends</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setTimeRange('week')}
            style={{
              background: timeRange === 'week' ? '#3b82f6' : '#e5e7eb',
              color: timeRange === 'week' ? 'white' : '#374151',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Week
          </button>
          <button
            onClick={() => setTimeRange('month')}
            style={{
              background: timeRange === 'month' ? '#3b82f6' : '#e5e7eb',
              color: timeRange === 'month' ? 'white' : '#374151',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Month
          </button>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '10px' }}>
        {weeklyTrends.map((trend, index) => (
          <div key={index} style={{ minWidth: '80px', textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
              {formatDate(trend.date)}
            </div>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: getHealthScoreColor(trend.healthScore),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '14px',
              margin: '0 auto 5px auto'
            }}>
              {Math.round(trend.healthScore)}
            </div>
            <div style={{ fontSize: '10px', color: '#6b7280' }}>
              {Math.round(trend.completionRate)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderUpcomingEvents = () => (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#1f2937' }}>Upcoming Events (Next 7 Days)</h3>
      
      {upcomingEvents.length === 0 ? (
        <p style={{ color: '#6b7280', margin: 0 }}>No upcoming events</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {upcomingEvents.slice(0, 5).map(event => (
            <div key={event.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              padding: '12px',
              background: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '20px' }}>
                {getEventTypeIcon(event.type)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#1f2937' }}>
                  {event.title}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  {event.scheduledTime.toLocaleDateString('en-US', { 
                    weekday: 'short',
                    month: 'short', 
                    day: 'numeric' 
                  })} at {formatTime(event.scheduledTime)}
                </div>
              </div>
              <div style={{
                background: getEventPriorityColor(event.priority),
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '10px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                {event.priority}
              </div>
            </div>
          ))}
          {upcomingEvents.length > 5 && (
            <div style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
              +{upcomingEvents.length - 5} more events
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderMissedEvents = () => (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '20px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#1f2937' }}>Recent Missed Events</h3>
      
      {missedEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🎉</div>
          <p style={{ color: '#22c55e', margin: 0, fontWeight: 'bold' }}>
            Great! No missed events in the last 7 days
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {missedEvents.slice(0, 5).map(event => (
            <div key={event.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              padding: '12px',
              background: '#fef2f2',
              borderRadius: '8px',
              border: '1px solid #fecaca'
            }}>
              <div style={{ fontSize: '20px' }}>
                ❌
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#1f2937' }}>
                  {event.title}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  Missed on {event.scheduledTime.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })} at {formatTime(event.scheduledTime)}
                </div>
              </div>
              <div style={{
                background: '#ef4444',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '10px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                Missed
              </div>
            </div>
          ))}
          {missedEvents.length > 5 && (
            <div style={{ textAlign: 'center', color: '#ef4444', fontSize: '14px', fontWeight: 'bold' }}>
              ⚠️ {missedEvents.length - 5} more missed events
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderQuickActions = () => (
    <div style={{
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#1f2937' }}>Quick Actions</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
        <button style={{
          background: '#3b82f6',
          color: 'white',
          border: 'none',
          padding: '15px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          <span style={{ fontSize: '20px' }}>🍽️</span>
          Log Meal
        </button>
        
        <button style={{
          background: '#ef4444',
          color: 'white',
          border: 'none',
          padding: '15px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          <span style={{ fontSize: '20px' }}>💊</span>
          Log Medicine
        </button>
        
        <button style={{
          background: '#10b981',
          color: 'white',
          border: 'none',
          padding: '15px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          <span style={{ fontSize: '20px' }}>🏥</span>
          Schedule Appointment
        </button>
        
        <button style={{
          background: '#8b5cf6',
          color: 'white',
          border: 'none',
          padding: '15px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          <span style={{ fontSize: '20px' }}>📊</span>
          View Reports
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 30px 0', color: '#1f2937', fontSize: '28px' }}>
        Health Summary Dashboard
      </h1>
      
      {renderTodaySummary()}
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div>
          {renderHealthTrends()}
          {renderMissedEvents()}
        </div>
        
        <div>
          {renderUpcomingEvents()}
          {renderQuickActions()}
        </div>
      </div>
    </div>
  );
};

export default HealthSummaryDashboard;

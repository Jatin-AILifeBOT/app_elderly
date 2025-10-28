// Health Calendar Component
import React, { useState, useEffect } from 'react';
import { CalendarDay, HealthEvent, HealthSummary } from '../types/healthTracking';
import { healthTrackingService } from '../services/healthTrackingService';

interface HealthCalendarProps {
  onEventClick?: (event: HealthEvent) => void;
  onDateClick?: (date: Date) => void;
}

const HealthCalendar: React.FC<HealthCalendarProps> = ({ onEventClick, onDateClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    loadCalendarData();
  }, [currentDate, viewMode]);

  const loadCalendarData = () => {
    const data = healthTrackingService.getCalendarData(year, month);
    setCalendarData(data);
  };

  const getMonthName = (monthIndex: number) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[monthIndex];
  };

  const getDayName = (dayIndex: number) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[dayIndex];
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(month - 1);
    } else {
      newDate.setMonth(month + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    if (onDateClick) {
      onDateClick(date);
    }
  };

  const handleEventClick = (event: HealthEvent) => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return '#22c55e'; // Green
    if (score >= 60) return '#f59e0b'; // Yellow
    if (score >= 40) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'meal': return '#3b82f6'; // Blue
      case 'medicine': return '#ef4444'; // Red
      case 'appointment': return '#10b981'; // Green
      case 'exercise': return '#8b5cf6'; // Purple
      case 'vital': return '#f59e0b'; // Yellow
      default: return '#6b7280'; // Gray
    }
  };

  const getEventStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'missed': return '❌';
      case 'scheduled': return '⏰';
      case 'cancelled': return '🚫';
      default: return '⏰';
    }
  };

  const renderCalendarHeader = () => (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px',
      background: '#f8fafc',
      borderBottom: '2px solid #e2e8f0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <h2 style={{ margin: 0, color: '#1f2937' }}>
          {getMonthName(month)} {year}
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setViewMode('month')}
            style={{
              background: viewMode === 'month' ? '#3b82f6' : '#e5e7eb',
              color: viewMode === 'month' ? 'white' : '#374151',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Month
          </button>
          <button
            onClick={() => setViewMode('week')}
            style={{
              background: viewMode === 'week' ? '#3b82f6' : '#e5e7eb',
              color: viewMode === 'week' ? 'white' : '#374151',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Week
          </button>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={() => navigateMonth('prev')}
          style={{
            background: '#6b7280',
            color: 'white',
            border: 'none',
            padding: '8px 12px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          ←
        </button>
        <button
          onClick={goToToday}
          style={{
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Today
        </button>
        <button
          onClick={() => navigateMonth('next')}
          style={{
            background: '#6b7280',
            color: 'white',
            border: 'none',
            padding: '8px 12px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          →
        </button>
      </div>
    </div>
  );

  const renderCalendarGrid = () => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: '1px',
      background: '#e5e7eb',
      border: '1px solid #e5e7eb'
    }}>
      {/* Day headers */}
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
        <div key={day} style={{
          background: '#f3f4f6',
          padding: '10px',
          textAlign: 'center',
          fontWeight: 'bold',
          color: '#374151',
          fontSize: '14px'
        }}>
          {day}
        </div>
      ))}
      
      {/* Calendar days */}
      {calendarData.map(day => (
        <div
          key={day.date.toISOString()}
          onClick={() => handleDateClick(day.date)}
          style={{
            background: 'white',
            minHeight: '120px',
            padding: '8px',
            cursor: 'pointer',
            border: day.isToday ? '2px solid #3b82f6' : '1px solid #e5e7eb',
            position: 'relative',
            opacity: day.isCurrentMonth ? 1 : 0.5
          }}
        >
          {/* Date number */}
          <div style={{
            fontWeight: day.isToday ? 'bold' : 'normal',
            color: day.isToday ? '#3b82f6' : '#374151',
            marginBottom: '4px'
          }}>
            {day.date.getDate()}
          </div>
          
          {/* Health score indicator */}
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: getHealthScoreColor(day.summary.healthScore),
            marginBottom: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            color: 'white',
            fontWeight: 'bold'
          }}>
            {Math.round(day.summary.healthScore)}
          </div>
          
          {/* Events */}
          <div style={{ fontSize: '10px' }}>
            {day.events.slice(0, 3).map(event => (
              <div
                key={event.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleEventClick(event);
                }}
                style={{
                  background: getEventTypeColor(event.type),
                  color: 'white',
                  padding: '2px 4px',
                  borderRadius: '3px',
                  marginBottom: '2px',
                  cursor: 'pointer',
                  fontSize: '9px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px'
                }}
              >
                <span>{getEventStatusIcon(event.status)}</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {event.title}
                </span>
              </div>
            ))}
            {day.events.length > 3 && (
              <div style={{
                color: '#6b7280',
                fontSize: '9px',
                textAlign: 'center'
              }}>
                +{day.events.length - 3} more
              </div>
            )}
          </div>
          
          {/* Missed events indicator */}
          {day.summary.missedEvents > 0 && (
            <div style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              background: '#ef4444',
              color: 'white',
              borderRadius: '50%',
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 'bold'
            }}>
              {day.summary.missedEvents}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderSelectedDateDetails = () => {
    if (!selectedDate) return null;

    const dayData = calendarData.find(day => 
      day.date.toDateString() === selectedDate.toDateString()
    );

    if (!dayData) return null;

    return (
      <div style={{
        background: '#f8fafc',
        padding: '20px',
        borderTop: '2px solid #e2e8f0'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#1f2937' }}>
          {selectedDate.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </h3>
        
        {/* Health Summary */}
        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '15px',
          border: '1px solid #e5e7eb'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#374151' }}>Health Summary</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            <div>
              <span style={{ color: '#6b7280', fontSize: '14px' }}>Health Score:</span>
              <span style={{ 
                color: getHealthScoreColor(dayData.summary.healthScore),
                fontWeight: 'bold',
                marginLeft: '8px'
              }}>
                {Math.round(dayData.summary.healthScore)}/100
              </span>
            </div>
            <div>
              <span style={{ color: '#6b7280', fontSize: '14px' }}>Completion Rate:</span>
              <span style={{ fontWeight: 'bold', marginLeft: '8px' }}>
                {Math.round(dayData.summary.completionRate)}%
              </span>
            </div>
            <div>
              <span style={{ color: '#6b7280', fontSize: '14px' }}>Total Events:</span>
              <span style={{ fontWeight: 'bold', marginLeft: '8px' }}>
                {dayData.summary.totalEvents}
              </span>
            </div>
            <div>
              <span style={{ color: '#6b7280', fontSize: '14px' }}>Completed:</span>
              <span style={{ fontWeight: 'bold', marginLeft: '8px', color: '#22c55e' }}>
                {dayData.summary.completedEvents}
              </span>
            </div>
          </div>
          
          {/* Alerts */}
          {dayData.summary.alerts.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <h5 style={{ margin: '0 0 5px 0', color: '#ef4444' }}>Alerts:</h5>
              {dayData.summary.alerts.map((alert, index) => (
                <div key={index} style={{
                  color: '#ef4444',
                  fontSize: '14px',
                  marginBottom: '2px'
                }}>
                  ⚠️ {alert}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Events List */}
        <div style={{
          background: 'white',
          padding: '15px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#374151' }}>Events</h4>
          {dayData.events.length === 0 ? (
            <p style={{ color: '#6b7280', margin: 0 }}>No events scheduled for this day</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {dayData.events.map(event => (
                <div
                  key={event.id}
                  onClick={() => handleEventClick(event)}
                  style={{
                    background: '#f8fafc',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <div style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: getEventTypeColor(event.type)
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                      {getEventStatusIcon(event.status)} {event.title}
                    </div>
                    <div style={{ color: '#6b7280', fontSize: '12px' }}>
                      {event.scheduledTime.toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                  <div style={{
                    background: getEventTypeColor(event.type),
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    textTransform: 'uppercase'
                  }}>
                    {event.type}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    }}>
      {renderCalendarHeader()}
      {renderCalendarGrid()}
      {renderSelectedDateDetails()}
    </div>
  );
};

export default HealthCalendar;

// Calendar Filter Component
import React, { useState } from 'react';
import { CalendarFilter as CalendarFilterType } from '../types/healthMonitoring';
import { format, subDays, subWeeks, subMonths, startOfMonth, endOfMonth } from 'date-fns';

interface CalendarFilterProps {
  filter: CalendarFilterType;
  onFilterChange: (filter: CalendarFilterType) => void;
}

const CalendarFilter: React.FC<CalendarFilterProps> = ({ filter, onFilterChange }) => {
  const [showCustomRange, setShowCustomRange] = useState(false);

  const presetRanges = [
    {
      label: 'Last 7 Days',
      value: '7days',
      getRange: () => ({
        startDate: subDays(new Date(), 7),
        endDate: new Date()
      })
    },
    {
      label: 'Last 30 Days',
      value: '30days',
      getRange: () => ({
        startDate: subDays(new Date(), 30),
        endDate: new Date()
      })
    },
    {
      label: 'Last 3 Months',
      value: '3months',
      getRange: () => ({
        startDate: subMonths(new Date(), 3),
        endDate: new Date()
      })
    },
    {
      label: 'This Month',
      value: 'thismonth',
      getRange: () => ({
        startDate: startOfMonth(new Date()),
        endDate: endOfMonth(new Date())
      })
    },
    {
      label: 'Custom Range',
      value: 'custom',
      getRange: () => filter
    }
  ];

  const handlePresetClick = (preset: typeof presetRanges[0]) => {
    if (preset.value === 'custom') {
      setShowCustomRange(true);
    } else {
      setShowCustomRange(false);
      onFilterChange(preset.getRange());
    }
  };

  const handleCustomRangeChange = (field: 'startDate' | 'endDate', value: string) => {
    const date = new Date(value);
    onFilterChange({
      ...filter,
      [field]: date
    });
  };

  const getActivePreset = () => {
    const currentRange = filter.endDate.getTime() - filter.startDate.getTime();
    const daysDiff = Math.round(currentRange / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 7) return '7days';
    if (daysDiff === 30) return '30days';
    if (daysDiff >= 85 && daysDiff <= 95) return '3months';
    if (format(filter.startDate, 'yyyy-MM') === format(new Date(), 'yyyy-MM') && 
        format(filter.endDate, 'yyyy-MM') === format(new Date(), 'yyyy-MM')) return 'thismonth';
    return 'custom';
  };

  const activePreset = getActivePreset();

  return (
    <div style={{
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
      border: '2px solid #e5e7eb',
      borderRadius: '15px',
      padding: '25px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    }}>
      <h3 style={{
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        📅 Filter by Date Range
      </h3>

      {/* Preset Buttons */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '20px'
      }}>
        {presetRanges.map((preset) => (
          <button
            key={preset.value}
            onClick={() => handlePresetClick(preset)}
            style={{
              background: activePreset === preset.value 
                ? 'linear-gradient(135deg, #3b82f6, #2563eb)' 
                : 'white',
              color: activePreset === preset.value ? 'white' : '#6b7280',
              border: activePreset === preset.value 
                ? 'none' 
                : '2px solid #e5e7eb',
              borderRadius: '10px',
              padding: '10px 16px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: activePreset === preset.value 
                ? '0 4px 12px rgba(59, 130, 246, 0.3)' 
                : '0 2px 4px rgba(0,0,0,0.05)'
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom Range Inputs */}
      {showCustomRange && (
        <div style={{
          background: '#f8fafc',
          border: '2px solid #e2e8f0',
          borderRadius: '12px',
          padding: '20px',
          marginTop: '15px'
        }}>
          <h4 style={{
            fontSize: '16px',
            fontWeight: 'bold',
            color: '#374151',
            marginBottom: '15px'
          }}>
            Select Custom Range
          </h4>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            alignItems: 'end'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                Start Date
              </label>
              <input
                type="date"
                value={format(filter.startDate, 'yyyy-MM-dd')}
                onChange={(e) => handleCustomRangeChange('startDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white'
                }}
              />
            </div>
            
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '8px'
              }}>
                End Date
              </label>
              <input
                type="date"
                value={format(filter.endDate, 'yyyy-MM-dd')}
                onChange={(e) => handleCustomRangeChange('endDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  background: 'white'
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Current Range Display */}
      <div style={{
        background: '#f0fdf4',
        border: '2px solid #bbf7d0',
        borderRadius: '10px',
        padding: '15px',
        marginTop: '15px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '8px'
        }}>
          <span style={{ fontSize: '16px' }}>📅</span>
          <span style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#166534'
          }}>
            Current Range:
          </span>
        </div>
        <p style={{
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#16a34a',
          margin: 0
        }}>
          {format(filter.startDate, 'MMM dd, yyyy')} - {format(filter.endDate, 'MMM dd, yyyy')}
        </p>
        <p style={{
          fontSize: '12px',
          color: '#15803d',
          margin: '5px 0 0 0'
        }}>
          {Math.round((filter.endDate.getTime() - filter.startDate.getTime()) / (1000 * 60 * 60 * 24))} days
        </p>
      </div>
    </div>
  );
};

export default CalendarFilter;

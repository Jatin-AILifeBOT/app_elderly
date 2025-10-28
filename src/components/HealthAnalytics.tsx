// Health Analytics Component with Charts
import React, { useState } from 'react';
import { ChartData, MoodChartData } from '../types/healthMonitoring';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface HealthAnalyticsProps {
  chartData: ChartData[];
  moodData: MoodChartData[];
  isLoading: boolean;
}

const HealthAnalytics: React.FC<HealthAnalyticsProps> = ({ chartData, moodData, isLoading }) => {
  const [activeChart, setActiveChart] = useState<'bp' | 'heart' | 'sugar' | 'weight' | 'mood'>('bp');

  const chartButtonStyle = (chart: string) => ({
    background: activeChart === chart ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'transparent',
    color: activeChart === chart ? 'white' : '#6b7280',
    border: activeChart === chart ? 'none' : '2px solid #e5e7eb',
    borderRadius: '12px',
    padding: '12px 20px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: activeChart === chart ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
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
        <p style={{ fontSize: '18px', color: '#6b7280' }}>Loading analytics...</p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>📊</div>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
          No Data for Analytics
        </h3>
        <p style={{ fontSize: '16px', color: '#6b7280' }}>
          Add some health entries to see your analytics!
        </p>
      </div>
    );
  }

  const renderBloodPressureChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="date" 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
          domain={[60, 200]}
        />
        <Tooltip 
          contentStyle={{
            background: 'white',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        />
        <Line 
          type="monotone" 
          dataKey="systolic" 
          stroke="#ef4444" 
          strokeWidth={3}
          dot={{ r: 6, fill: '#ef4444' }}
          activeDot={{ r: 8, fill: '#dc2626' }}
          name="Systolic"
        />
        <Line 
          type="monotone" 
          dataKey="diastolic" 
          stroke="#3b82f6" 
          strokeWidth={3}
          dot={{ r: 6, fill: '#3b82f6' }}
          activeDot={{ r: 8, fill: '#2563eb' }}
          name="Diastolic"
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderHeartRateChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="date" 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
          domain={[50, 120]}
        />
        <Tooltip 
          contentStyle={{
            background: 'white',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        />
        <Line 
          type="monotone" 
          dataKey="heartRate" 
          stroke="#ef4444" 
          strokeWidth={3}
          dot={{ r: 6, fill: '#ef4444' }}
          activeDot={{ r: 8, fill: '#dc2626' }}
          name="Heart Rate (bpm)"
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderSugarLevelChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="date" 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
          domain={[70, 150]}
        />
        <Tooltip 
          contentStyle={{
            background: 'white',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        />
        <Line 
          type="monotone" 
          dataKey="sugarLevel" 
          stroke="#f59e0b" 
          strokeWidth={3}
          dot={{ r: 6, fill: '#f59e0b' }}
          activeDot={{ r: 8, fill: '#d97706' }}
          name="Sugar Level (mg/dL)"
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderWeightChart = () => (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="date" 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          fontSize={12}
          tick={{ fill: '#6b7280' }}
        />
        <Tooltip 
          contentStyle={{
            background: 'white',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
        />
        <Line 
          type="monotone" 
          dataKey="weight" 
          stroke="#10b981" 
          strokeWidth={3}
          dot={{ r: 6, fill: '#10b981' }}
          activeDot={{ r: 8, fill: '#059669' }}
          name="Weight (kg)"
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderMoodChart = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'center' }}>
      {/* Pie Chart */}
      <div>
        <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px', textAlign: 'center' }}>
          Mood Distribution
        </h4>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={moodData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={true}
              outerRadius={80}
              fill="#8884d8"
              dataKey="count"
            >
              {moodData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div>
        <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px', textAlign: 'center' }}>
          Mood Frequency
        </h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={moodData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="mood" 
              stroke="#6b7280"
              fontSize={12}
              tick={{ fill: '#6b7280' }}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tick={{ fill: '#6b7280' }}
            />
            <Tooltip 
              contentStyle={{
                background: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {moodData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '40px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '10px'
        }}>
          📊 Health Analytics
        </h2>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0
        }}>
          Visual insights into your health trends and patterns
        </p>
      </div>

      {/* Chart Type Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '40px',
        background: '#f8fafc',
        borderRadius: '15px',
        padding: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        border: '2px solid #e2e8f0'
      }}>
        <button style={chartButtonStyle('bp')} onClick={() => setActiveChart('bp')}>
          🩺 Blood Pressure
        </button>
        <button style={chartButtonStyle('heart')} onClick={() => setActiveChart('heart')}>
          ❤️ Heart Rate
        </button>
        <button style={chartButtonStyle('sugar')} onClick={() => setActiveChart('sugar')}>
          🍯 Sugar Level
        </button>
        <button style={chartButtonStyle('weight')} onClick={() => setActiveChart('weight')}>
          ⚖️ Weight
        </button>
        <button style={chartButtonStyle('mood')} onClick={() => setActiveChart('mood')}>
          😊 Mood
        </button>
      </div>

      {/* Chart Container */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '2px solid #e5e7eb',
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.1)'
      }}>
        {activeChart === 'bp' && (
          <div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Blood Pressure Trend
            </h3>
            {renderBloodPressureChart()}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '30px',
              marginTop: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '3px', background: '#ef4444', borderRadius: '2px' }} />
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Systolic</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '3px', background: '#3b82f6', borderRadius: '2px' }} />
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Diastolic</span>
              </div>
            </div>
          </div>
        )}

        {activeChart === 'heart' && (
          <div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Heart Rate Trend
            </h3>
            {renderHeartRateChart()}
          </div>
        )}

        {activeChart === 'sugar' && (
          <div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Blood Sugar Level Trend
            </h3>
            {renderSugarLevelChart()}
          </div>
        )}

        {activeChart === 'weight' && (
          <div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Weight Trend
            </h3>
            {renderWeightChart()}
          </div>
        )}

        {activeChart === 'mood' && (
          <div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Mood Analytics
            </h3>
            {renderMoodChart()}
          </div>
        )}
      </div>

      {/* Chart Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginTop: '30px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
          border: '2px solid #f87171',
          borderRadius: '15px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📈</div>
          <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#991b1b', margin: '0 0 5px 0' }}>
            Data Points
          </h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626', margin: 0 }}>
            {chartData.length}
          </p>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
          border: '2px solid #60a5fa',
          borderRadius: '15px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
          <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e40af', margin: '0 0 5px 0' }}>
            Time Period
          </h4>
          <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>
            {chartData.length > 0 ? `${chartData.length} days` : 'No data'}
          </p>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4, #bbf7d0)',
          border: '2px solid #4ade80',
          borderRadius: '15px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎯</div>
          <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', margin: '0 0 5px 0' }}>
            Mood Entries
          </h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#16a34a', margin: 0 }}>
            {moodData.reduce((sum, mood) => sum + mood.count, 0)}
          </p>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          border: '2px solid #f59e0b',
          borderRadius: '15px',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
          <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#92400e', margin: '0 0 5px 0' }}>
            Real-time
          </h4>
          <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#b45309', margin: 0 }}>
            Live Updates
          </p>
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

export default HealthAnalytics;

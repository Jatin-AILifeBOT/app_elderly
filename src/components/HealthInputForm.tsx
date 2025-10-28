// Health Input Form Component
import React, { useState } from 'react';
import { MoodType } from '../types/healthMonitoring';

interface HealthInputFormProps {
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

const HealthInputForm: React.FC<HealthInputFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    bloodPressure: { systolic: '', diastolic: '' },
    heartRate: '',
    sugarLevel: '',
    weight: '',
    mood: 'neutral' as MoodType,
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const moodOptions: { value: MoodType; label: string; emoji: string }[] = [
    { value: 'happy', label: 'Happy', emoji: '😊' },
    { value: 'neutral', label: 'Neutral', emoji: '😐' },
    { value: 'sad', label: 'Sad', emoji: '😢' },
    { value: 'stressed', label: 'Stressed', emoji: '😰' },
    { value: 'anxious', label: 'Anxious', emoji: '😟' },
    { value: 'excited', label: 'Excited', emoji: '🤩' },
    { value: 'calm', label: 'Calm', emoji: '😌' },
    { value: 'energetic', label: 'Energetic', emoji: '⚡' }
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.bloodPressure.systolic || isNaN(Number(formData.bloodPressure.systolic))) {
      newErrors.systolic = 'Please enter a valid systolic pressure';
    } else if (Number(formData.bloodPressure.systolic) < 70 || Number(formData.bloodPressure.systolic) > 250) {
      newErrors.systolic = 'Systolic pressure should be between 70-250 mmHg';
    }

    if (!formData.bloodPressure.diastolic || isNaN(Number(formData.bloodPressure.diastolic))) {
      newErrors.diastolic = 'Please enter a valid diastolic pressure';
    } else if (Number(formData.bloodPressure.diastolic) < 40 || Number(formData.bloodPressure.diastolic) > 150) {
      newErrors.diastolic = 'Diastolic pressure should be between 40-150 mmHg';
    }

    if (!formData.heartRate || isNaN(Number(formData.heartRate))) {
      newErrors.heartRate = 'Please enter a valid heart rate';
    } else if (Number(formData.heartRate) < 30 || Number(formData.heartRate) > 200) {
      newErrors.heartRate = 'Heart rate should be between 30-200 bpm';
    }

    if (!formData.sugarLevel || isNaN(Number(formData.sugarLevel))) {
      newErrors.sugarLevel = 'Please enter a valid sugar level';
    } else if (Number(formData.sugarLevel) < 50 || Number(formData.sugarLevel) > 500) {
      newErrors.sugarLevel = 'Sugar level should be between 50-500 mg/dL';
    }

    if (!formData.weight || isNaN(Number(formData.weight))) {
      newErrors.weight = 'Please enter a valid weight';
    } else if (Number(formData.weight) < 20 || Number(formData.weight) > 300) {
      newErrors.weight = 'Weight should be between 20-300 kg';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const entryData = {
      bloodPressure: {
        systolic: Number(formData.bloodPressure.systolic),
        diastolic: Number(formData.bloodPressure.diastolic)
      },
      heartRate: Number(formData.heartRate),
      sugarLevel: Number(formData.sugarLevel),
      weight: Number(formData.weight),
      mood: formData.mood,
      notes: formData.notes
    };

    onSubmit(entryData);

    // Reset form
    setFormData({
      bloodPressure: { systolic: '', diastolic: '' },
      heartRate: '',
      sugarLevel: '',
      weight: '',
      mood: 'neutral',
      notes: ''
    });
    setErrors({});
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    background: 'white'
  };

  const errorInputStyle = {
    ...inputStyle,
    border: '2px solid #ef4444',
    background: '#fef2f2'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px'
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
          📝 Add Health Entry
        </h2>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0
        }}>
          Record your health parameters for real-time tracking and AI insights
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto' }}>
        {/* Blood Pressure */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            🩺 Blood Pressure
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={labelStyle}>Systolic (mmHg)</label>
              <input
                type="number"
                value={formData.bloodPressure.systolic}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  bloodPressure: { ...prev.bloodPressure, systolic: e.target.value }
                }))}
                style={errors.systolic ? errorInputStyle : inputStyle}
                placeholder="120"
                min="70"
                max="250"
              />
              {errors.systolic && (
                <p style={{ color: '#ef4444', fontSize: '14px', margin: '5px 0 0 0' }}>
                  {errors.systolic}
                </p>
              )}
            </div>
            <div>
              <label style={labelStyle}>Diastolic (mmHg)</label>
              <input
                type="number"
                value={formData.bloodPressure.diastolic}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  bloodPressure: { ...prev.bloodPressure, diastolic: e.target.value }
                }))}
                style={errors.diastolic ? errorInputStyle : inputStyle}
                placeholder="80"
                min="40"
                max="150"
              />
              {errors.diastolic && (
                <p style={{ color: '#ef4444', fontSize: '14px', margin: '5px 0 0 0' }}>
                  {errors.diastolic}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Heart Rate */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            ❤️ Heart Rate
          </h3>
          <div>
            <label style={labelStyle}>Heart Rate (bpm)</label>
            <input
              type="number"
              value={formData.heartRate}
              onChange={(e) => setFormData(prev => ({ ...prev, heartRate: e.target.value }))}
              style={errors.heartRate ? errorInputStyle : inputStyle}
              placeholder="72"
              min="30"
              max="200"
            />
            {errors.heartRate && (
              <p style={{ color: '#ef4444', fontSize: '14px', margin: '5px 0 0 0' }}>
                {errors.heartRate}
              </p>
            )}
          </div>
        </div>

        {/* Sugar Level */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            🍯 Blood Sugar Level
          </h3>
          <div>
            <label style={labelStyle}>Sugar Level (mg/dL)</label>
            <input
              type="number"
              value={formData.sugarLevel}
              onChange={(e) => setFormData(prev => ({ ...prev, sugarLevel: e.target.value }))}
              style={errors.sugarLevel ? errorInputStyle : inputStyle}
              placeholder="95"
              min="50"
              max="500"
            />
            {errors.sugarLevel && (
              <p style={{ color: '#ef4444', fontSize: '14px', margin: '5px 0 0 0' }}>
                {errors.sugarLevel}
              </p>
            )}
          </div>
        </div>

        {/* Weight */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            ⚖️ Weight
          </h3>
          <div>
            <label style={labelStyle}>Weight (kg)</label>
            <input
              type="number"
              value={formData.weight}
              onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
              style={errors.weight ? errorInputStyle : inputStyle}
              placeholder="70"
              min="20"
              max="300"
              step="0.1"
            />
            {errors.weight && (
              <p style={{ color: '#ef4444', fontSize: '14px', margin: '5px 0 0 0' }}>
                {errors.weight}
              </p>
            )}
          </div>
        </div>

        {/* Mood */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            😊 Mood
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '12px'
          }}>
            {moodOptions.map((mood) => (
              <button
                key={mood.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, mood: mood.value }))}
                style={{
                  padding: '12px',
                  border: formData.mood === mood.value ? '3px solid #3b82f6' : '2px solid #e5e7eb',
                  borderRadius: '12px',
                  background: formData.mood === mood.value ? '#eff6ff' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span style={{ fontSize: '24px' }}>{mood.emoji}</span>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: formData.mood === mood.value ? '#2563eb' : '#6b7280'
                }}>
                  {mood.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            📝 Notes (Optional)
          </h3>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            style={{
              ...inputStyle,
              minHeight: '100px',
              resize: 'vertical'
            }}
            placeholder="Add any additional notes about your health..."
          />
        </div>

        {/* Submit Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              background: isLoading 
                ? 'linear-gradient(135deg, #9ca3af, #6b7280)' 
                : 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              border: 'none',
              borderRadius: '15px',
              padding: '16px 40px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              margin: '0 auto'
            }}
          >
            {isLoading ? (
              <>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid white',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                Saving...
              </>
            ) : (
              <>
                💾 Save Health Entry
              </>
            )}
          </button>
        </div>
      </form>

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

export default HealthInputForm;

// Health Monitoring Types
export interface HealthEntry {
  id: string;
  timestamp: Date;
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };
  heartRate: number;
  sugarLevel: number;
  weight: number;
  mood: MoodType;
  notes?: string;
  userId?: string;
}

export type MoodType = 'happy' | 'neutral' | 'sad' | 'stressed' | 'anxious' | 'excited' | 'calm' | 'energetic';

export interface HealthStatistics {
  totalEntries: number;
  averageBP: {
    systolic: number;
    diastolic: number;
  };
  highestBP: {
    systolic: number;
    diastolic: number;
    date: Date;
  };
  lowestBP: {
    systolic: number;
    diastolic: number;
    date: Date;
  };
  averageHeartRate: number;
  averageSugarLevel: number;
  averageWeight: number;
  mostCommonMood: MoodType;
  moodDistribution: Record<MoodType, number>;
  weeklyAverages: {
    week: string;
    avgBP: { systolic: number; diastolic: number };
    avgHeartRate: number;
    avgSugarLevel: number;
    avgWeight: number;
  }[];
  monthlyAverages: {
    month: string;
    avgBP: { systolic: number; diastolic: number };
    avgHeartRate: number;
    avgSugarLevel: number;
    avgWeight: number;
  }[];
}

export interface HealthInsight {
  id: string;
  timestamp: Date;
  type: 'warning' | 'suggestion' | 'positive' | 'alert';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'blood_pressure' | 'heart_rate' | 'sugar_level' | 'weight' | 'mood' | 'general';
  actionable?: boolean;
  actionText?: string;
  actionUrl?: string;
}

export interface ChartData {
  date: string;
  systolic: number;
  diastolic: number;
  heartRate: number;
  sugarLevel: number;
  weight: number;
  mood: string;
  [key: string]: any; // Index signature for Recharts compatibility
}

export interface MoodChartData {
  mood: string;
  count: number;
  percentage: number;
  color: string;
  [key: string]: any; // Index signature for Recharts compatibility
}

export interface CalendarFilter {
  startDate: Date;
  endDate: Date;
  selectedDate?: Date;
}

export interface HealthGoal {
  id: string;
  type: 'blood_pressure' | 'heart_rate' | 'sugar_level' | 'weight' | 'mood';
  targetValue: number;
  currentValue: number;
  targetDate: Date;
  achieved: boolean;
  description: string;
}

export interface LLMHealthSuggestion {
  id: string;
  timestamp: Date;
  suggestion: string;
  reasoning: string;
  priority: 'low' | 'medium' | 'high';
  category: 'diet' | 'exercise' | 'medication' | 'lifestyle' | 'medical';
  actionable: boolean;
  confidence: number; // 0-100
}

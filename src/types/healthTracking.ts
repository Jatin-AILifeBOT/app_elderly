// Health Tracking Types and Interfaces
export interface HealthEvent {
  id: string;
  type: 'meal' | 'medicine' | 'appointment' | 'exercise' | 'vital';
  title: string;
  description?: string;
  scheduledTime: Date;
  completedTime?: Date;
  status: 'scheduled' | 'completed' | 'missed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  category?: string;
  notes?: string;
}

export interface MealEvent extends HealthEvent {
  type: 'meal';
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodItems?: string[];
  calories?: number;
  dietaryRestrictions?: string[];
}

export interface MedicineEvent extends HealthEvent {
  type: 'medicine';
  medicineName: string;
  dosage: string;
  frequency: 'once' | 'twice' | 'thrice' | 'as_needed';
  instructions?: string;
  sideEffects?: string[];
}

export interface AppointmentEvent extends HealthEvent {
  type: 'appointment';
  doctorName: string;
  specialty: string;
  location: string;
  duration: number; // in minutes
  preparation?: string[];
}

// Real-time data types
export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: 'once_daily' | 'twice_daily' | 'thrice_daily' | 'as_needed';
  timings: string[];
  taken: boolean[];
  category: string;
  instructions: string;
  instructionsHi?: string;
  isInsulin: boolean;
  sideEffects?: string[];
  lastTaken?: Date | null;
  nextDue?: Date | null;
}

export interface Meal {
  id: string;
  name: string;
  nameHi?: string;
  time: string;
  description: string;
  descriptionHi?: string;
  calories: number;
  completed: boolean;
  customizable: boolean;
  lastCompleted?: Date | null;
  nextDue?: Date | null;
}

export interface Appointment {
  id: string;
  type: 'doctor' | 'lab_test' | 'specialist' | 'emergency';
  title: string;
  titleHi?: string;
  doctorName: string;
  specialization?: string;
  date: Date;
  time: string;
  location: string;
  notes?: string;
  reminder: boolean;
  completed: boolean;
  reminderSent?: boolean;
  nextReminder?: Date;
}

export interface Caregiver {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email?: string;
  priority: 'primary' | 'secondary' | 'emergency';
  lastContact?: Date;
  contactFrequency?: string;
  responsibilities?: string[];
  isAvailable?: boolean;
  lastSeen?: Date;
}

export interface HealthStat {
  id: string;
  type: 'bp_systolic' | 'bp_diastolic' | 'glucose_fasting' | 'glucose_post_meal' | 'weight' | 'temperature' | 'heart_rate' | 'spo2' | 'mood';
  value: string | number;
  date: Date;
  time: string;
  status: 'normal' | 'high' | 'low' | 'critical';
  unit: string;
  notes?: string;
  trend?: 'up' | 'down' | 'stable';
  lastUpdated?: Date;
}

export interface HealthSummary {
  date: Date;
  totalEvents: number;
  completedEvents: number;
  missedEvents: number;
  completionRate: number;
  missedMeals: number;
  missedMedicines: number;
  missedAppointments: number;
  healthScore: number; // 0-100
  alerts: string[];
}

export interface CalendarDay {
  date: Date;
  events: HealthEvent[];
  summary: HealthSummary;
  isToday: boolean;
  isCurrentMonth: boolean;
}

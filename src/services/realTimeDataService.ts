// Real-time Data Service
import { Medication, Meal, Appointment, Caregiver, HealthStat } from '../types/healthTracking';

export interface RealTimeData {
  medications: Medication[];
  meals: Meal[];
  appointments: Appointment[];
  caregivers: Caregiver[];
  healthStats: HealthStat[];
  lastUpdated: Date;
}

export class RealTimeDataService {
  private static instance: RealTimeDataService;
  private data: RealTimeData;
  private listeners: ((data: RealTimeData) => void)[] = [];
  private updateInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.data = {
      medications: [],
      meals: [],
      appointments: [],
      caregivers: [],
      healthStats: [],
      lastUpdated: new Date()
    };
    this.initializeData();
    this.startRealTimeUpdates();
  }

  public static getInstance(): RealTimeDataService {
    if (!RealTimeDataService.instance) {
      RealTimeDataService.instance = new RealTimeDataService();
    }
    return RealTimeDataService.instance;
  }

  private initializeData() {
    // Load from localStorage if available
    const savedData = localStorage.getItem('realTimeHealthData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        // Convert date strings back to Date objects
        if (parsed.appointments) {
          parsed.appointments = parsed.appointments.map((apt: any) => ({
            ...apt,
            date: new Date(apt.date),
            nextReminder: apt.nextReminder ? new Date(apt.nextReminder) : undefined
          }));
        }
        if (parsed.medications) {
          parsed.medications = parsed.medications.map((med: any) => ({
            ...med,
            lastTaken: med.lastTaken ? new Date(med.lastTaken) : null,
            nextDue: med.nextDue ? new Date(med.nextDue) : null
          }));
        }
        if (parsed.meals) {
          parsed.meals = parsed.meals.map((meal: any) => ({
            ...meal,
            lastCompleted: meal.lastCompleted ? new Date(meal.lastCompleted) : null,
            nextDue: meal.nextDue ? new Date(meal.nextDue) : null
          }));
        }
        if (parsed.caregivers) {
          parsed.caregivers = parsed.caregivers.map((cg: any) => ({
            ...cg,
            lastContact: cg.lastContact ? new Date(cg.lastContact) : undefined,
            lastSeen: cg.lastSeen ? new Date(cg.lastSeen) : undefined
          }));
        }
        if (parsed.healthStats) {
          parsed.healthStats = parsed.healthStats.map((stat: any) => ({
            ...stat,
            date: new Date(stat.date),
            lastUpdated: stat.lastUpdated ? new Date(stat.lastUpdated) : undefined
          }));
        }
        this.data = {
          ...parsed,
          lastUpdated: new Date()
        };
        return;
      } catch (error) {
        console.error('Failed to load saved data:', error);
      }
    }

    // Initialize with realistic data
    this.data = {
      medications: this.generateMedications(),
      meals: this.generateMeals(),
      appointments: this.generateAppointments(),
      caregivers: this.generateCaregivers(),
      healthStats: this.generateHealthStats(),
      lastUpdated: new Date()
    };
  }

  private generateMedications(): Medication[] {
    const today = new Date();
    return [
      {
        id: '1',
        name: 'Metformin',
        dosage: '500mg',
        frequency: 'twice_daily',
        timings: ['08:00', '20:00'],
        taken: this.generateTakenArray(['08:00', '20:00']),
        category: 'diabetes',
        instructions: 'Take with food to reduce stomach upset',
        instructionsHi: 'पेट की परेशानी से बचने के लिए खाने के साथ लें',
        isInsulin: false,
        sideEffects: ['Nausea', 'Diarrhea'],
        lastTaken: this.getLastTakenTime(['08:00', '20:00']),
        nextDue: this.getNextDueTime(['08:00', '20:00'])
      },
      {
        id: '2',
        name: 'Insulin (Rapid-acting)',
        dosage: '10 units',
        frequency: 'thrice_daily',
        timings: ['07:30', '12:30', '19:30'],
        taken: this.generateTakenArray(['07:30', '12:30', '19:30']),
        category: 'diabetes',
        instructions: 'Inject 15 minutes before meals',
        instructionsHi: 'खाने से 15 मिनट पहले इंजेक्ट करें',
        isInsulin: true,
        sideEffects: ['Low blood sugar', 'Injection site reactions'],
        lastTaken: this.getLastTakenTime(['07:30', '12:30', '19:30']),
        nextDue: this.getNextDueTime(['07:30', '12:30', '19:30'])
      },
      {
        id: '3',
        name: 'Amlodipine',
        dosage: '5mg',
        frequency: 'once_daily',
        timings: ['09:00'],
        taken: this.generateTakenArray(['09:00']),
        category: 'hypertension',
        instructions: 'Take at the same time every day',
        instructionsHi: 'हर दिन एक ही समय पर लें',
        isInsulin: false,
        sideEffects: ['Swelling', 'Dizziness'],
        lastTaken: this.getLastTakenTime(['09:00']),
        nextDue: this.getNextDueTime(['09:00'])
      }
    ];
  }

  private generateMeals(): Meal[] {
    return [
      {
        id: '1',
        name: 'Breakfast',
        nameHi: 'नाश्ता',
        time: '08:00',
        description: 'Light breakfast with fruits and whole grains',
        descriptionHi: 'फलों और साबुत अनाज के साथ हल्का नाश्ता',
        calories: 300,
        completed: this.isMealCompleted('08:00'),
        customizable: true,
        lastCompleted: this.getLastCompletedTime('08:00'),
        nextDue: this.getNextMealTime('08:00')
      },
      {
        id: '2',
        name: 'Morning Snack',
        nameHi: 'सुबह का स्नैक',
        time: '10:30',
        description: 'Nuts or fresh fruit',
        descriptionHi: 'नट्स या ताजे फल',
        calories: 150,
        completed: this.isMealCompleted('10:30'),
        customizable: true,
        lastCompleted: this.getLastCompletedTime('10:30'),
        nextDue: this.getNextMealTime('10:30')
      },
      {
        id: '3',
        name: 'Lunch',
        nameHi: 'दोपहर का खाना',
        time: '13:00',
        description: 'Balanced meal with vegetables and protein',
        descriptionHi: 'सब्जियों और प्रोटीन के साथ संतुलित भोजन',
        calories: 450,
        completed: this.isMealCompleted('13:00'),
        customizable: true,
        lastCompleted: this.getLastCompletedTime('13:00'),
        nextDue: this.getNextMealTime('13:00')
      },
      {
        id: '4',
        name: 'Evening Snack',
        nameHi: 'शाम का स्नैक',
        time: '16:30',
        description: 'Light snack with tea',
        descriptionHi: 'चाय के साथ हल्का स्नैक',
        calories: 100,
        completed: this.isMealCompleted('16:30'),
        customizable: true,
        lastCompleted: this.getLastCompletedTime('16:30'),
        nextDue: this.getNextMealTime('16:30')
      },
      {
        id: '5',
        name: 'Dinner',
        nameHi: 'रात का खाना',
        time: '19:00',
        description: 'Light dinner with minimal carbs',
        descriptionHi: 'कम कार्बोहाइड्रेट के साथ हल्का रात्रिभोज',
        calories: 350,
        completed: this.isMealCompleted('19:00'),
        customizable: true,
        lastCompleted: this.getLastCompletedTime('19:00'),
        nextDue: this.getNextMealTime('19:00')
      }
    ];
  }

  private generateAppointments(): Appointment[] {
    const today = new Date();
    return [
      {
        id: '1',
        type: 'doctor',
        title: 'Routine Checkup with Dr. Priya Singh',
        titleHi: 'डॉ. प्रिया सिंह के साथ नियमित जांच',
        doctorName: 'Dr. Priya Singh',
        specialization: 'General Physician',
        date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
        time: '10:00',
        location: 'Apollo Clinic, Sector 10',
        notes: 'Bring all medication bottles and recent test reports',
        reminder: true,
        completed: false,
        reminderSent: false,
        nextReminder: this.getNextReminderTime(new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000))
      },
      {
        id: '2',
        type: 'lab_test',
        title: 'HbA1c and Lipid Profile Test',
        titleHi: 'HbA1c और लिपिड प्रोफाइल जांच',
        doctorName: 'Lab Technician',
        date: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
        time: '08:00',
        location: 'Pathology Lab, Ground Floor',
        notes: 'Fasting required - 12 hours before test',
        reminder: true,
        completed: false,
        reminderSent: false,
        nextReminder: this.getNextReminderTime(new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000))
      }
    ];
  }

  private generateCaregivers(): Caregiver[] {
    return [
      {
        id: '1',
        name: 'Rajesh Sharma',
        relation: 'Son',
        phone: '+91-9876543211',
        email: 'rajesh.sharma@email.com',
        priority: 'primary',
        lastContact: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        contactFrequency: 'daily',
        responsibilities: ['Medication reminders', 'Doctor appointments'],
        isAvailable: true,
        lastSeen: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      },
      {
        id: '2',
        name: 'Priya Sharma',
        relation: 'Daughter-in-law',
        phone: '+91-9876543212',
        email: 'priya.sharma@email.com',
        priority: 'secondary',
        lastContact: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        contactFrequency: 'weekly',
        responsibilities: ['Meal planning', 'Health monitoring'],
        isAvailable: false,
        lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      }
    ];
  }

  private generateHealthStats(): HealthStat[] {
    const today = new Date();
    const now = new Date();
    return [
      {
        id: '1',
        type: 'bp_systolic',
        value: this.generateRealisticBP('systolic'),
        date: today,
        time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        status: this.getBPStatus('systolic'),
        unit: 'mmHg',
        notes: 'Morning reading',
        trend: this.getTrend('bp_systolic'),
        lastUpdated: now
      },
      {
        id: '2',
        type: 'bp_diastolic',
        value: this.generateRealisticBP('diastolic'),
        date: today,
        time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        status: this.getBPStatus('diastolic'),
        unit: 'mmHg',
        notes: 'Morning reading',
        trend: this.getTrend('bp_diastolic'),
        lastUpdated: now
      },
      {
        id: '3',
        type: 'glucose_fasting',
        value: this.generateRealisticGlucose(),
        date: today,
        time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        status: this.getGlucoseStatus(),
        unit: 'mg/dL',
        notes: 'Fasting glucose',
        trend: this.getTrend('glucose_fasting'),
        lastUpdated: now
      }
    ];
  }

  // Helper methods for realistic data generation
  private generateTakenArray(timings: string[]): boolean[] {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    return timings.map(time => {
      const timeDiff = this.getTimeDifference(time, currentTime);
      // If it's past the time and within 2 hours, mark as taken (realistic behavior)
      return timeDiff < 0 && timeDiff > -120; // -120 minutes = 2 hours
    });
  }

  private getLastTakenTime(timings: string[]): Date | null {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    for (const time of timings) {
      const timeDiff = this.getTimeDifference(time, currentTime);
      if (timeDiff < 0 && timeDiff > -120) {
        const [hours, minutes] = time.split(':').map(Number);
        const takenTime = new Date(now);
        takenTime.setHours(hours, minutes, 0, 0);
        return takenTime;
      }
    }
    return null;
  }

  private getNextDueTime(timings: string[]): Date | null {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    for (const time of timings) {
      const timeDiff = this.getTimeDifference(time, currentTime);
      if (timeDiff > 0) {
        const [hours, minutes] = time.split(':').map(Number);
        const nextTime = new Date(now);
        nextTime.setHours(hours, minutes, 0, 0);
        return nextTime;
      }
    }
    return null;
  }

  private isMealCompleted(time: string): boolean {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const timeDiff = this.getTimeDifference(time, currentTime);
    return timeDiff < 0 && timeDiff > -180; // Completed if past time and within 3 hours
  }

  private getLastCompletedTime(time: string): Date | null {
    if (this.isMealCompleted(time)) {
      const now = new Date();
      const [hours, minutes] = time.split(':').map(Number);
      const completedTime = new Date(now);
      completedTime.setHours(hours, minutes, 0, 0);
      return completedTime;
    }
    return null;
  }

  private getNextMealTime(time: string): Date | null {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const timeDiff = this.getTimeDifference(time, currentTime);
    
    if (timeDiff > 0) {
      const [hours, minutes] = time.split(':').map(Number);
      const nextTime = new Date(now);
      nextTime.setHours(hours, minutes, 0, 0);
      return nextTime;
    }
    return null;
  }

  private getNextReminderTime(appointmentDate: Date): Date {
    const reminderTime = new Date(appointmentDate);
    reminderTime.setHours(appointmentDate.getHours() - 24); // 24 hours before
    return reminderTime;
  }

  private generateRealisticBP(type: 'systolic' | 'diastolic'): string {
    if (type === 'systolic') {
      return (115 + Math.random() * 20).toFixed(0); // 115-135 range
    } else {
      return (70 + Math.random() * 15).toFixed(0); // 70-85 range
    }
  }

  private generateRealisticGlucose(): string {
    return (85 + Math.random() * 30).toFixed(0); // 85-115 range
  }

  private getBPStatus(type: 'systolic' | 'diastolic'): 'normal' | 'high' | 'low' {
    // Simplified logic - in real app, this would be more sophisticated
    return 'normal';
  }

  private getGlucoseStatus(): 'normal' | 'high' | 'low' {
    return 'normal';
  }

  private getTrend(type: string): 'up' | 'down' | 'stable' {
    const trends = ['up', 'down', 'stable'];
    return trends[Math.floor(Math.random() * trends.length)] as 'up' | 'down' | 'stable';
  }

  private getTimeDifference(time1: string, time2: string): number {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    return (h1 * 60 + m1) - (h2 * 60 + m2);
  }

  private startRealTimeUpdates() {
    // Update data every 30 seconds for real-time feel
    this.updateInterval = setInterval(() => {
      this.updateRealTimeData();
    }, 30000);

    // Also update immediately
    this.updateRealTimeData();
  }

  private updateRealTimeData() {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    // Update medication taken status
    this.data.medications = this.data.medications.map(med => ({
      ...med,
      taken: this.generateTakenArray(med.timings),
      lastTaken: this.getLastTakenTime(med.timings),
      nextDue: this.getNextDueTime(med.timings)
    }));

    // Update meal completion status
    this.data.meals = this.data.meals.map(meal => ({
      ...meal,
      completed: this.isMealCompleted(meal.time),
      lastCompleted: this.getLastCompletedTime(meal.time),
      nextDue: this.getNextMealTime(meal.time)
    }));

    // Update health stats with new readings
    this.data.healthStats = this.data.healthStats.map(stat => ({
      ...stat,
      value: stat.type.includes('bp') ? 
        this.generateRealisticBP(stat.type.includes('systolic') ? 'systolic' : 'diastolic') :
        stat.type === 'glucose_fasting' ? this.generateRealisticGlucose() : stat.value,
      time: currentTime,
      lastUpdated: now,
      trend: this.getTrend(stat.type)
    }));

    // Update caregivers last seen
    this.data.caregivers = this.data.caregivers.map(caregiver => ({
      ...caregiver,
      lastSeen: new Date(now.getTime() - Math.random() * 60 * 60 * 1000) // Random within last hour
    }));

    this.data.lastUpdated = now;
    this.saveData();
    this.notifyListeners();
  }

  private saveData() {
    try {
      localStorage.setItem('realTimeHealthData', JSON.stringify(this.data));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.data));
  }

  public subscribe(listener: (data: RealTimeData) => void): () => void {
    this.listeners.push(listener);
    // Immediately call with current data
    listener(this.data);

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  public getData(): RealTimeData {
    return { ...this.data };
  }

  public updateMedication(medicationId: string, updates: Partial<Medication>) {
    this.data.medications = this.data.medications.map(med => 
      med.id === medicationId ? { ...med, ...updates } : med
    );
    this.data.lastUpdated = new Date();
    this.saveData();
    this.notifyListeners();
  }

  public updateMeal(mealId: string, updates: Partial<Meal>) {
    this.data.meals = this.data.meals.map(meal => 
      meal.id === mealId ? { ...meal, ...updates } : meal
    );
    this.data.lastUpdated = new Date();
    this.saveData();
    this.notifyListeners();
  }

  public addHealthStat(stat: HealthStat) {
    this.data.healthStats.push(stat);
    this.data.lastUpdated = new Date();
    this.saveData();
    this.notifyListeners();
  }

  public destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }
}

export const realTimeDataService = RealTimeDataService.getInstance();

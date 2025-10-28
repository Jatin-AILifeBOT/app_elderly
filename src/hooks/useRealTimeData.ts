// Real-time Data Hook
import { useState, useEffect } from 'react';
import { realTimeDataService, RealTimeData } from '../services/realTimeDataService';
import { Medication, Meal, Appointment, Caregiver, HealthStat } from '../types/healthTracking';

export const useRealTimeData = () => {
  const [data, setData] = useState<RealTimeData>(realTimeDataService.getData());
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    const unsubscribe = realTimeDataService.subscribe((newData) => {
      setData(newData);
      setLastUpdated(newData.lastUpdated);
    });

    return unsubscribe;
  }, []);

  const updateMedication = (medicationId: string, updates: Partial<Medication>) => {
    setIsLoading(true);
    realTimeDataService.updateMedication(medicationId, updates);
    setIsLoading(false);
  };

  const updateMeal = (mealId: string, updates: Partial<Meal>) => {
    setIsLoading(true);
    realTimeDataService.updateMeal(mealId, updates);
    setIsLoading(false);
  };

  const addHealthStat = (stat: HealthStat) => {
    setIsLoading(true);
    realTimeDataService.addHealthStat(stat);
    setIsLoading(false);
  };

  const markMedicationTaken = (medicationId: string, timingIndex: number) => {
    const medication = data.medications.find(med => med.id === medicationId);
    if (medication) {
      const newTaken = [...medication.taken];
      newTaken[timingIndex] = true;
      updateMedication(medicationId, { 
        taken: newTaken,
        lastTaken: new Date()
      });
    }
  };

  const markMedicationUntaken = (medicationId: string, timingIndex: number) => {
    const medication = data.medications.find(med => med.id === medicationId);
    if (medication) {
      const newTaken = [...medication.taken];
      newTaken[timingIndex] = false;
      updateMedication(medicationId, { 
        taken: newTaken,
        lastTaken: null
      });
    }
  };

  const markMealCompleted = (mealId: string) => {
    updateMeal(mealId, { 
      completed: true,
      lastCompleted: new Date()
    });
  };

  const markMealUncompleted = (mealId: string) => {
    updateMeal(mealId, { 
      completed: false,
      lastCompleted: null
    });
  };

  const getUpcomingMedications = (): Medication[] => {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    return data.medications.filter(med => {
      return med.timings.some((time, index) => {
        const timeDiff = getTimeDifference(time, currentTime);
        return timeDiff > 0 && timeDiff <= 60 && !med.taken[index]; // Next hour and not taken
      });
    });
  };

  const getOverdueMedications = (): Medication[] => {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    return data.medications.filter(med => {
      return med.timings.some((time, index) => {
        const timeDiff = getTimeDifference(time, currentTime);
        return timeDiff < 0 && timeDiff >= -120 && !med.taken[index]; // Overdue within 2 hours
      });
    });
  };

  const getUpcomingMeals = (): Meal[] => {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    return data.meals.filter(meal => {
      const timeDiff = getTimeDifference(meal.time, currentTime);
      return timeDiff > 0 && timeDiff <= 60 && !meal.completed; // Next hour and not completed
    });
  };

  const getOverdueMeals = (): Meal[] => {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    return data.meals.filter(meal => {
      const timeDiff = getTimeDifference(meal.time, currentTime);
      return timeDiff < 0 && timeDiff >= -180 && !meal.completed; // Overdue within 3 hours
    });
  };

  const getTodaysProgress = () => {
    const totalMedications = data.medications.reduce((sum, med) => sum + med.timings.length, 0);
    const takenMedications = data.medications.reduce((sum, med) => 
      sum + med.taken.filter(taken => taken).length, 0
    );
    
    const totalMeals = data.meals.length;
    const completedMeals = data.meals.filter(meal => meal.completed).length;
    
    const totalTasks = totalMedications + totalMeals;
    const completedTasks = takenMedications + completedMeals;
    
    return {
      totalTasks,
      completedTasks,
      progressPercentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      medicationProgress: totalMedications > 0 ? Math.round((takenMedications / totalMedications) * 100) : 0,
      mealProgress: totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0
    };
  };

  const getHealthAlerts = (): string[] => {
    const alerts: string[] = [];
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    // Check for overdue medications
    const overdueMeds = getOverdueMedications();
    if (overdueMeds.length > 0) {
      alerts.push(`⚠️ ${overdueMeds.length} medication(s) overdue`);
    }

    // Check for overdue meals
    const overdueMeals = getOverdueMeals();
    if (overdueMeals.length > 0) {
      alerts.push(`🍽️ ${overdueMeals.length} meal(s) overdue`);
    }

    // Check for upcoming medications
    const upcomingMeds = getUpcomingMedications();
    if (upcomingMeds.length > 0) {
      alerts.push(`💊 ${upcomingMeds.length} medication(s) due soon`);
    }

    // Check for upcoming meals
    const upcomingMeals = getUpcomingMeals();
    if (upcomingMeals.length > 0) {
      alerts.push(`🍽️ ${upcomingMeals.length} meal(s) due soon`);
    }

    // Check health stats for critical values
    const criticalStats = data.healthStats.filter(stat => stat.status === 'critical');
    if (criticalStats.length > 0) {
      alerts.push(`🚨 ${criticalStats.length} critical health reading(s)`);
    }

    return alerts;
  };

  const getTimeDifference = (time1: string, time2: string): number => {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    return (h1 * 60 + m1) - (h2 * 60 + m2);
  };

  return {
    data,
    isLoading,
    lastUpdated,
    medications: data.medications,
    meals: data.meals,
    appointments: data.appointments,
    caregivers: data.caregivers,
    healthStats: data.healthStats,
    updateMedication,
    updateMeal,
    addHealthStat,
    markMedicationTaken,
    markMedicationUntaken,
    markMealCompleted,
    markMealUncompleted,
    getUpcomingMedications,
    getOverdueMedications,
    getUpcomingMeals,
    getOverdueMeals,
    getTodaysProgress,
    getHealthAlerts
  };
};

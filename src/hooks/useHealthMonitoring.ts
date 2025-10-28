// Health Monitoring Hook
import { useState, useEffect } from 'react';
import { healthMonitoringService } from '../services/healthMonitoringService';
import { HealthEntry, HealthStatistics, HealthInsight, ChartData, MoodChartData, LLMHealthSuggestion, MoodType } from '../types/healthMonitoring';

export const useHealthMonitoring = () => {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [insights, setInsights] = useState<HealthInsight[]>([]);
  const [suggestions, setSuggestions] = useState<LLMHealthSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    const unsubscribe = healthMonitoringService.subscribe((data) => {
      setEntries(data.entries);
      setInsights(data.insights);
      setSuggestions(data.suggestions);
      setLastUpdated(new Date());
    });

    return unsubscribe;
  }, []);

  const addHealthEntry = async (entry: Omit<HealthEntry, 'id' | 'timestamp'>) => {
    setIsLoading(true);
    try {
      const newEntry = healthMonitoringService.addHealthEntry(entry);
      return newEntry;
    } finally {
      setIsLoading(false);
    }
  };

  const getHealthEntries = (startDate?: Date, endDate?: Date) => {
    return healthMonitoringService.getHealthEntries(startDate, endDate);
  };

  const getHealthStatistics = (startDate?: Date, endDate?: Date): HealthStatistics => {
    return healthMonitoringService.getHealthStatistics(startDate, endDate);
  };

  const getChartData = (startDate?: Date, endDate?: Date): ChartData[] => {
    return healthMonitoringService.getChartData(startDate, endDate);
  };

  const getMoodChartData = (): MoodChartData[] => {
    return healthMonitoringService.getMoodChartData();
  };

  const getInsights = (): HealthInsight[] => {
    return healthMonitoringService.getInsights();
  };

  const getLLMSuggestions = (): LLMHealthSuggestion[] => {
    return healthMonitoringService.getLLMSuggestions();
  };

  const getRecentEntries = (days: number): HealthEntry[] => {
    return healthMonitoringService.getRecentEntries(days);
  };

  return {
    entries,
    insights,
    suggestions,
    isLoading,
    lastUpdated,
    addHealthEntry,
    getHealthEntries,
    getHealthStatistics,
    getChartData,
    getMoodChartData,
    getInsights,
    getLLMSuggestions,
    getRecentEntries
  };
};

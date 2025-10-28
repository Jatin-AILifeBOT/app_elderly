// Health Monitoring Service with Real-time LLM Integration
import { HealthEntry, HealthStatistics, HealthInsight, ChartData, MoodChartData, LLMHealthSuggestion, MoodType } from '../types/healthMonitoring';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isAfter, isBefore, subDays, subWeeks, subMonths } from 'date-fns';

const STORAGE_KEY_ENTRIES = 'healthEntries';
const STORAGE_KEY_INSIGHTS = 'healthInsights';
const STORAGE_KEY_SUGGESTIONS = 'llmSuggestions';

export class HealthMonitoringService {
  private static instance: HealthMonitoringService;
  private entries: HealthEntry[] = [];
  private insights: HealthInsight[] = [];
  private suggestions: LLMHealthSuggestion[] = [];
  private listeners: ((data: any) => void)[] = [];
  private llmUpdateInterval: NodeJS.Timeout | null = null;

  private constructor() {
    this.loadData();
    this.startLLMUpdates();
  }

  public static getInstance(): HealthMonitoringService {
    if (!HealthMonitoringService.instance) {
      HealthMonitoringService.instance = new HealthMonitoringService();
    }
    return HealthMonitoringService.instance;
  }

  private loadData() {
    try {
      const savedEntries = localStorage.getItem(STORAGE_KEY_ENTRIES);
      const savedInsights = localStorage.getItem(STORAGE_KEY_INSIGHTS);
      const savedSuggestions = localStorage.getItem(STORAGE_KEY_SUGGESTIONS);

      this.entries = savedEntries ? JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp)
      })) : this.generateSampleData();

      this.insights = savedInsights ? JSON.parse(savedInsights).map((insight: any) => ({
        ...insight,
        timestamp: new Date(insight.timestamp)
      })) : [];

      this.suggestions = savedSuggestions ? JSON.parse(savedSuggestions).map((suggestion: any) => ({
        ...suggestion,
        timestamp: new Date(suggestion.timestamp)
      })) : [];
    } catch (error) {
      console.error('Error loading health data:', error);
      this.entries = [];
      this.insights = [];
      this.suggestions = [];
    }
  }

  private saveData() {
    try {
      localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(this.entries));
      localStorage.setItem(STORAGE_KEY_INSIGHTS, JSON.stringify(this.insights));
      localStorage.setItem(STORAGE_KEY_SUGGESTIONS, JSON.stringify(this.suggestions));
    } catch (error) {
      console.error('Error saving health data:', error);
    }
  }

  private startLLMUpdates() {
    // Update LLM suggestions every 5 minutes
    this.llmUpdateInterval = setInterval(() => {
      this.generateLLMSuggestions();
    }, 5 * 60 * 1000);

    // Generate initial suggestions
    this.generateLLMSuggestions();
  }

  private async generateLLMSuggestions() {
    try {
      const recentEntries = this.getRecentEntries(7); // Last 7 days
      if (recentEntries.length === 0) return;

      const healthSummary = this.generateHealthSummary(recentEntries);
      const suggestions = await this.callLLMForSuggestions(healthSummary);
      
      if (suggestions.length > 0) {
        this.suggestions = [...this.suggestions, ...suggestions].slice(-50); // Keep last 50
        this.saveData();
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Error generating LLM suggestions:', error);
    }
  }

  private generateHealthSummary(entries: HealthEntry[]): string {
    const avgBP = this.calculateAverageBP(entries);
    const avgHeartRate = entries.reduce((sum, e) => sum + e.heartRate, 0) / entries.length;
    const avgSugarLevel = entries.reduce((sum, e) => sum + e.sugarLevel, 0) / entries.length;
    const avgWeight = entries.reduce((sum, e) => sum + e.weight, 0) / entries.length;
    
    const moodCounts = entries.reduce((counts, entry) => {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
      return counts;
    }, {} as Record<MoodType, number>);

    const mostCommonMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0] as MoodType] > moodCounts[b[0] as MoodType] ? a : b
    )[0] as MoodType;

    return `Health Summary for the last 7 days:
- Average Blood Pressure: ${avgBP.systolic}/${avgBP.diastolic} mmHg
- Average Heart Rate: ${avgHeartRate.toFixed(1)} bpm
- Average Sugar Level: ${avgSugarLevel.toFixed(1)} mg/dL
- Average Weight: ${avgWeight.toFixed(1)} kg
- Most Common Mood: ${mostCommonMood}
- Total Entries: ${entries.length}
- Recent Trends: ${this.analyzeTrends(entries)}`;
  }

  private analyzeTrends(entries: HealthEntry[]): string {
    if (entries.length < 2) return 'Insufficient data for trend analysis';

    const sortedEntries = entries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const firstHalf = sortedEntries.slice(0, Math.floor(sortedEntries.length / 2));
    const secondHalf = sortedEntries.slice(Math.floor(sortedEntries.length / 2));

    const firstAvgBP = this.calculateAverageBP(firstHalf);
    const secondAvgBP = this.calculateAverageBP(secondHalf);

    const trends = [];
    
    if (secondAvgBP.systolic > firstAvgBP.systolic + 5) {
      trends.push('Blood pressure increasing');
    } else if (secondAvgBP.systolic < firstAvgBP.systolic - 5) {
      trends.push('Blood pressure decreasing');
    }

    const firstAvgHR = firstHalf.reduce((sum, e) => sum + e.heartRate, 0) / firstHalf.length;
    const secondAvgHR = secondHalf.reduce((sum, e) => sum + e.heartRate, 0) / secondHalf.length;

    if (secondAvgHR > firstAvgHR + 5) {
      trends.push('Heart rate increasing');
    } else if (secondAvgHR < firstAvgHR - 5) {
      trends.push('Heart rate decreasing');
    }

    return trends.length > 0 ? trends.join(', ') : 'Stable trends';
  }

  private async callLLMForSuggestions(healthSummary: string): Promise<LLMHealthSuggestion[]> {
    try {
      // Simulate LLM API call - replace with actual Azure OpenAI call
      const mockSuggestions: LLMHealthSuggestion[] = [
        {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          timestamp: new Date(),
          suggestion: "Consider taking a 10-minute walk after meals to help regulate blood sugar levels.",
          reasoning: "Your recent sugar levels show some fluctuation. Light exercise after meals can help stabilize glucose levels.",
          priority: 'medium',
          category: 'lifestyle',
          actionable: true,
          confidence: 85
        },
        {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          timestamp: new Date(),
          suggestion: "Try deep breathing exercises for 5 minutes when feeling stressed.",
          reasoning: "Your mood tracking shows periods of stress. Deep breathing can help reduce stress and improve overall well-being.",
          priority: 'high',
          category: 'lifestyle',
          actionable: true,
          confidence: 90
        }
      ];

      // In a real implementation, you would call your Azure OpenAI endpoint here
      // const response = await fetch('/api/health-insights', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ healthSummary })
      // });
      // const suggestions = await response.json();

      return mockSuggestions;
    } catch (error) {
      console.error('Error calling LLM for suggestions:', error);
      return [];
    }
  }

  private calculateAverageBP(entries: HealthEntry[]): { systolic: number; diastolic: number } {
    if (entries.length === 0) return { systolic: 0, diastolic: 0 };
    
    const totalSystolic = entries.reduce((sum, entry) => sum + entry.bloodPressure.systolic, 0);
    const totalDiastolic = entries.reduce((sum, entry) => sum + entry.bloodPressure.diastolic, 0);
    
    return {
      systolic: totalSystolic / entries.length,
      diastolic: totalDiastolic / entries.length
    };
  }

  public addHealthEntry(entry: Omit<HealthEntry, 'id' | 'timestamp'>): HealthEntry {
    const newEntry: HealthEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      timestamp: new Date(),
      ...entry
    };

    this.entries.push(newEntry);
    this.saveData();
    this.generateInsights(newEntry);
    this.notifyListeners();

    // Trigger immediate LLM update for new entry
    setTimeout(() => this.generateLLMSuggestions(), 1000);

    return newEntry;
  }

  private generateInsights(entry: HealthEntry) {
    const insights: HealthInsight[] = [];

    // Blood Pressure Insights
    if (entry.bloodPressure.systolic > 140 || entry.bloodPressure.diastolic > 90) {
      insights.push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        timestamp: new Date(),
        type: 'warning',
        title: 'High Blood Pressure Detected',
        message: `Your blood pressure reading of ${entry.bloodPressure.systolic}/${entry.bloodPressure.diastolic} mmHg is above normal range.`,
        severity: 'high',
        category: 'blood_pressure',
        actionable: true,
        actionText: 'Consult your doctor'
      });
    }

    // Heart Rate Insights
    if (entry.heartRate > 100) {
      insights.push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        timestamp: new Date(),
        type: 'alert',
        title: 'Elevated Heart Rate',
        message: `Your heart rate of ${entry.heartRate} bpm is higher than normal resting rate.`,
        severity: 'medium',
        category: 'heart_rate',
        actionable: true,
        actionText: 'Rest and monitor'
      });
    }

    // Sugar Level Insights
    if (entry.sugarLevel > 140) {
      insights.push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        timestamp: new Date(),
        type: 'warning',
        title: 'High Blood Sugar',
        message: `Your blood sugar level of ${entry.sugarLevel} mg/dL is elevated.`,
        severity: 'high',
        category: 'sugar_level',
        actionable: true,
        actionText: 'Check with healthcare provider'
      });
    }

    // Mood Insights
    if (entry.mood === 'stressed' || entry.mood === 'anxious') {
      insights.push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        timestamp: new Date(),
        type: 'suggestion',
        title: 'Mood Support',
        message: 'Consider relaxation techniques or talking to someone about your feelings.',
        severity: 'medium',
        category: 'mood',
        actionable: true,
        actionText: 'Try relaxation exercises'
      });
    }

    this.insights = [...this.insights, ...insights].slice(-100); // Keep last 100 insights
  }

  public getHealthEntries(startDate?: Date, endDate?: Date): HealthEntry[] {
    let filteredEntries = [...this.entries];

    if (startDate && endDate) {
      filteredEntries = filteredEntries.filter(entry => 
        entry.timestamp >= startDate && entry.timestamp <= endDate
      );
    }

    return filteredEntries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public getRecentEntries(days: number): HealthEntry[] {
    const cutoffDate = subDays(new Date(), days);
    return this.entries.filter(entry => entry.timestamp >= cutoffDate);
  }

  public getHealthStatistics(startDate?: Date, endDate?: Date): HealthStatistics {
    const entries = this.getHealthEntries(startDate, endDate);
    
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        averageBP: { systolic: 0, diastolic: 0 },
        highestBP: { systolic: 0, diastolic: 0, date: new Date() },
        lowestBP: { systolic: 0, diastolic: 0, date: new Date() },
        averageHeartRate: 0,
        averageSugarLevel: 0,
        averageWeight: 0,
        mostCommonMood: 'neutral',
        moodDistribution: {} as Record<MoodType, number>,
        weeklyAverages: [],
        monthlyAverages: []
      };
    }

    const avgBP = this.calculateAverageBP(entries);
    
    const highestBP = entries.reduce((highest, entry) => 
      entry.bloodPressure.systolic > highest.systolic ? 
        { ...entry.bloodPressure, date: entry.timestamp } : highest,
      { systolic: 0, diastolic: 0, date: new Date() }
    );

    const lowestBP = entries.reduce((lowest, entry) => 
      entry.bloodPressure.systolic < lowest.systolic ? 
        { ...entry.bloodPressure, date: entry.timestamp } : lowest,
      { systolic: 999, diastolic: 999, date: new Date() }
    );

    const avgHeartRate = entries.reduce((sum, entry) => sum + entry.heartRate, 0) / entries.length;
    const avgSugarLevel = entries.reduce((sum, entry) => sum + entry.sugarLevel, 0) / entries.length;
    const avgWeight = entries.reduce((sum, entry) => sum + entry.weight, 0) / entries.length;

    const moodCounts = entries.reduce((counts, entry) => {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
      return counts;
    }, {} as Record<MoodType, number>);

    const mostCommonMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0] as MoodType] > moodCounts[b[0] as MoodType] ? a : b
    )[0] as MoodType;

    return {
      totalEntries: entries.length,
      averageBP: avgBP,
      highestBP,
      lowestBP,
      averageHeartRate: avgHeartRate,
      averageSugarLevel: avgSugarLevel,
      averageWeight: avgWeight,
      mostCommonMood,
      moodDistribution: moodCounts,
      weeklyAverages: this.calculateWeeklyAverages(entries),
      monthlyAverages: this.calculateMonthlyAverages(entries)
    };
  }

  private calculateWeeklyAverages(entries: HealthEntry[]) {
    const weeks: { [key: string]: HealthEntry[] } = {};
    
    entries.forEach(entry => {
      const weekStart = startOfWeek(entry.timestamp);
      const weekKey = format(weekStart, 'yyyy-MM-dd');
      if (!weeks[weekKey]) weeks[weekKey] = [];
      weeks[weekKey].push(entry);
    });

    return Object.entries(weeks).map(([week, weekEntries]) => ({
      week,
      avgBP: this.calculateAverageBP(weekEntries),
      avgHeartRate: weekEntries.reduce((sum, e) => sum + e.heartRate, 0) / weekEntries.length,
      avgSugarLevel: weekEntries.reduce((sum, e) => sum + e.sugarLevel, 0) / weekEntries.length,
      avgWeight: weekEntries.reduce((sum, e) => sum + e.weight, 0) / weekEntries.length
    }));
  }

  private calculateMonthlyAverages(entries: HealthEntry[]) {
    const months: { [key: string]: HealthEntry[] } = {};
    
    entries.forEach(entry => {
      const monthStart = startOfMonth(entry.timestamp);
      const monthKey = format(monthStart, 'yyyy-MM');
      if (!months[monthKey]) months[monthKey] = [];
      months[monthKey].push(entry);
    });

    return Object.entries(months).map(([month, monthEntries]) => ({
      month,
      avgBP: this.calculateAverageBP(monthEntries),
      avgHeartRate: monthEntries.reduce((sum, e) => sum + e.heartRate, 0) / monthEntries.length,
      avgSugarLevel: monthEntries.reduce((sum, e) => sum + e.sugarLevel, 0) / monthEntries.length,
      avgWeight: monthEntries.reduce((sum, e) => sum + e.weight, 0) / monthEntries.length
    }));
  }

  public getChartData(startDate?: Date, endDate?: Date): ChartData[] {
    const entries = this.getHealthEntries(startDate, endDate);
    
    return entries.map(entry => ({
      date: format(entry.timestamp, 'MMM dd'),
      systolic: entry.bloodPressure.systolic,
      diastolic: entry.bloodPressure.diastolic,
      heartRate: entry.heartRate,
      sugarLevel: entry.sugarLevel,
      weight: entry.weight,
      mood: entry.mood
    }));
  }

  public getMoodChartData(): MoodChartData[] {
    const moodCounts = this.entries.reduce((counts, entry) => {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
      return counts;
    }, {} as Record<MoodType, number>);

    const total = this.entries.length;
    const moodColors: Record<MoodType, string> = {
      happy: '#10b981',
      neutral: '#6b7280',
      sad: '#3b82f6',
      stressed: '#ef4444',
      anxious: '#f59e0b',
      excited: '#8b5cf6',
      calm: '#06b6d4',
      energetic: '#84cc16'
    };

    return Object.entries(moodCounts).map(([mood, count]) => ({
      mood: mood.charAt(0).toUpperCase() + mood.slice(1),
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
      color: moodColors[mood as MoodType]
    }));
  }

  public getInsights(): HealthInsight[] {
    return [...this.insights].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public getLLMSuggestions(): LLMHealthSuggestion[] {
    return [...this.suggestions].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public subscribe(listener: (data: any) => void): () => void {
    this.listeners.push(listener);
    listener({ entries: this.entries, insights: this.insights, suggestions: this.suggestions });

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => 
      listener({ entries: this.entries, insights: this.insights, suggestions: this.suggestions })
    );
  }

  public destroy() {
    if (this.llmUpdateInterval) {
      clearInterval(this.llmUpdateInterval);
    }
  }

  private generateSampleData(): HealthEntry[] {
    const sampleEntries: HealthEntry[] = [];
    const moods: MoodType[] = ['happy', 'neutral', 'sad', 'stressed', 'anxious', 'excited', 'calm', 'energetic'];
    
    // Generate 30 days of sample data
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Generate 1-3 entries per day
      const entriesPerDay = Math.floor(Math.random() * 3) + 1;
      
      for (let j = 0; j < entriesPerDay; j++) {
        const hour = 8 + Math.floor(Math.random() * 12); // Random hour between 8 AM and 8 PM
        const minute = Math.floor(Math.random() * 60);
        const timestamp = new Date(date);
        timestamp.setHours(hour, minute, 0, 0);
        
        const entry: HealthEntry = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          timestamp,
          bloodPressure: {
            systolic: 110 + Math.floor(Math.random() * 40), // 110-150
            diastolic: 70 + Math.floor(Math.random() * 20)  // 70-90
          },
          heartRate: 60 + Math.floor(Math.random() * 40), // 60-100
          sugarLevel: 80 + Math.floor(Math.random() * 40), // 80-120
          weight: 65 + Math.random() * 20, // 65-85 kg
          mood: moods[Math.floor(Math.random() * moods.length)],
          notes: j === 0 ? `Morning check-in for ${date.toLocaleDateString()}` : undefined
        };
        
        sampleEntries.push(entry);
      }
    }
    
    return sampleEntries;
  }
}

export const healthMonitoringService = HealthMonitoringService.getInstance();

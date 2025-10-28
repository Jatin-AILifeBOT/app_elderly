// Health Tracking Service
import { HealthEvent, MealEvent, MedicineEvent, AppointmentEvent, HealthSummary, CalendarDay } from '../types/healthTracking';

export class HealthTrackingService {
  private events: HealthEvent[] = [];
  private currentDate: Date = new Date();

  constructor() {
    this.loadEvents();
    this.generateSampleData(); // For demo purposes
  }

  // Load events from localStorage
  private loadEvents() {
    try {
      const savedEvents = localStorage.getItem('healthEvents');
      if (savedEvents) {
        this.events = JSON.parse(savedEvents).map((event: any) => ({
          ...event,
          scheduledTime: new Date(event.scheduledTime),
          completedTime: event.completedTime ? new Date(event.completedTime) : undefined
        }));
      }
    } catch (error) {
      console.error('Failed to load health events:', error);
      this.events = [];
    }
  }

  // Save events to localStorage
  private saveEvents() {
    try {
      localStorage.setItem('healthEvents', JSON.stringify(this.events));
    } catch (error) {
      console.error('Failed to save health events:', error);
    }
  }

  // Generate sample data for demo
  private generateSampleData() {
    if (this.events.length === 0) {
      const today = new Date();
      const sampleEvents: HealthEvent[] = [
        // Today's events
        {
          id: '1',
          type: 'meal',
          title: 'Breakfast',
          mealType: 'breakfast',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 0),
          status: 'completed',
          completedTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 15),
          priority: 'high',
          foodItems: ['Oatmeal', 'Banana', 'Milk'],
          calories: 350
        } as MealEvent,
        {
          id: '2',
          type: 'medicine',
          title: 'Morning Medicine',
          medicineName: 'Metformin',
          dosage: '500mg',
          frequency: 'twice',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 30),
          status: 'completed',
          completedTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 35),
          priority: 'high',
          instructions: 'Take with food'
        } as MedicineEvent,
        {
          id: '3',
          type: 'meal',
          title: 'Lunch',
          mealType: 'lunch',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 13, 0),
          status: 'missed',
          priority: 'high',
          foodItems: ['Dal', 'Rice', 'Vegetables'],
          calories: 450
        } as MealEvent,
        {
          id: '4',
          type: 'medicine',
          title: 'Evening Medicine',
          medicineName: 'Lisinopril',
          dosage: '10mg',
          frequency: 'once',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0),
          status: 'scheduled',
          priority: 'high',
          instructions: 'Take with water'
        } as MedicineEvent,
        {
          id: '5',
          type: 'appointment',
          title: 'Doctor Appointment',
          doctorName: 'Dr. Sharma',
          specialty: 'Cardiology',
          location: 'Apollo Hospital',
          duration: 30,
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 10, 0),
          status: 'scheduled',
          priority: 'high',
          preparation: ['Fasting required', 'Bring reports']
        } as AppointmentEvent,
        // Yesterday's events
        {
          id: '6',
          type: 'meal',
          title: 'Breakfast',
          mealType: 'breakfast',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 8, 0),
          status: 'completed',
          completedTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 8, 10),
          priority: 'high',
          foodItems: ['Toast', 'Egg', 'Tea'],
          calories: 300
        } as MealEvent,
        {
          id: '7',
          type: 'medicine',
          title: 'Morning Medicine',
          medicineName: 'Metformin',
          dosage: '500mg',
          frequency: 'twice',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 8, 30),
          status: 'missed',
          priority: 'high',
          instructions: 'Take with food'
        } as MedicineEvent,
        {
          id: '8',
          type: 'meal',
          title: 'Dinner',
          mealType: 'dinner',
          scheduledTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 20, 0),
          status: 'completed',
          completedTime: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 20, 15),
          priority: 'high',
          foodItems: ['Chapati', 'Dal', 'Vegetables'],
          calories: 400
        } as MealEvent
      ];

      this.events = sampleEvents;
      this.saveEvents();
    }
  }

  // Add new health event
  addEvent(event: Omit<HealthEvent, 'id'>): HealthEvent {
    const newEvent: HealthEvent = {
      ...event,
      id: Date.now().toString()
    };
    this.events.push(newEvent);
    this.saveEvents();
    return newEvent;
  }

  // Update event status
  updateEventStatus(eventId: string, status: HealthEvent['status'], completedTime?: Date): boolean {
    const event = this.events.find(e => e.id === eventId);
    if (event) {
      event.status = status;
      if (completedTime) {
        event.completedTime = completedTime;
      }
      this.saveEvents();
      return true;
    }
    return false;
  }

  // Get events for a specific date
  getEventsForDate(date: Date): HealthEvent[] {
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    
    return this.events.filter(event => 
      event.scheduledTime >= startOfDay && event.scheduledTime < endOfDay
    );
  }

  // Get events for a date range
  getEventsForDateRange(startDate: Date, endDate: Date): HealthEvent[] {
    return this.events.filter(event => 
      event.scheduledTime >= startDate && event.scheduledTime <= endDate
    );
  }

  // Get health summary for a specific date
  getHealthSummary(date: Date): HealthSummary {
    const dayEvents = this.getEventsForDate(date);
    const totalEvents = dayEvents.length;
    const completedEvents = dayEvents.filter(e => e.status === 'completed').length;
    const missedEvents = dayEvents.filter(e => e.status === 'missed').length;
    const completionRate = totalEvents > 0 ? (completedEvents / totalEvents) * 100 : 100;

    const missedMeals = dayEvents.filter(e => e.type === 'meal' && e.status === 'missed').length;
    const missedMedicines = dayEvents.filter(e => e.type === 'medicine' && e.status === 'missed').length;
    const missedAppointments = dayEvents.filter(e => e.type === 'appointment' && e.status === 'missed').length;

    // Calculate health score (0-100)
    let healthScore = 100;
    healthScore -= missedMeals * 10; // Each missed meal reduces score by 10
    healthScore -= missedMedicines * 15; // Each missed medicine reduces score by 15
    healthScore -= missedAppointments * 20; // Each missed appointment reduces score by 20
    healthScore = Math.max(0, healthScore);

    const alerts: string[] = [];
    if (missedMeals > 0) alerts.push(`${missedMeals} missed meal(s)`);
    if (missedMedicines > 0) alerts.push(`${missedMedicines} missed medicine(s)`);
    if (missedAppointments > 0) alerts.push(`${missedAppointments} missed appointment(s)`);
    if (completionRate < 70) alerts.push('Low completion rate');

    return {
      date,
      totalEvents,
      completedEvents,
      missedEvents,
      completionRate,
      missedMeals,
      missedMedicines,
      missedAppointments,
      healthScore,
      alerts
    };
  }

  // Get calendar data for a month
  getCalendarData(year: number, month: number): CalendarDay[] {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const calendarDays: CalendarDay[] = [];
    const today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const events = this.getEventsForDate(date);
      const summary = this.getHealthSummary(date);

      calendarDays.push({
        date,
        events,
        summary,
        isToday: date.toDateString() === today.toDateString(),
        isCurrentMonth: true
      });
    }

    return calendarDays;
  }

  // Get upcoming events (next 7 days)
  getUpcomingEvents(days: number = 7): HealthEvent[] {
    const today = new Date();
    const endDate = new Date(today.getTime() + (days * 24 * 60 * 60 * 1000));
    
    return this.getEventsForDateRange(today, endDate)
      .filter(event => event.status === 'scheduled')
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());
  }

  // Get missed events for a date range
  getMissedEvents(startDate: Date, endDate: Date): HealthEvent[] {
    return this.getEventsForDateRange(startDate, endDate)
      .filter(event => event.status === 'missed')
      .sort((a, b) => b.scheduledTime.getTime() - a.scheduledTime.getTime());
  }

  // Get health trends (weekly/monthly)
  getHealthTrends(period: 'week' | 'month'): { date: Date; healthScore: number; completionRate: number }[] {
    const today = new Date();
    const trends: { date: Date; healthScore: number; completionRate: number }[] = [];
    
    if (period === 'week') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today.getTime() - (i * 24 * 60 * 60 * 1000));
        const summary = this.getHealthSummary(date);
        trends.push({
          date,
          healthScore: summary.healthScore,
          completionRate: summary.completionRate
        });
      }
    } else {
      // Monthly trends (last 30 days)
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today.getTime() - (i * 24 * 60 * 60 * 1000));
        const summary = this.getHealthSummary(date);
        trends.push({
          date,
          healthScore: summary.healthScore,
          completionRate: summary.completionRate
        });
      }
    }
    
    return trends;
  }

  // Mark event as completed
  markEventCompleted(eventId: string): boolean {
    return this.updateEventStatus(eventId, 'completed', new Date());
  }

  // Mark event as missed
  markEventMissed(eventId: string): boolean {
    return this.updateEventStatus(eventId, 'missed');
  }

  // Delete event
  deleteEvent(eventId: string): boolean {
    const index = this.events.findIndex(e => e.id === eventId);
    if (index !== -1) {
      this.events.splice(index, 1);
      this.saveEvents();
      return true;
    }
    return false;
  }

  // Get all events
  getAllEvents(): HealthEvent[] {
    return [...this.events];
  }

  // Clear all events (for testing)
  clearAllEvents(): void {
    this.events = [];
    this.saveEvents();
  }
}

// Export singleton instance
export const healthTrackingService = new HealthTrackingService();

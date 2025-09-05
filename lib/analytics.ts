import { mockEvents, mockRegistrations, type Event, type Registration } from "./events"

export interface EventAnalytics {
  eventId: string
  eventTitle: string
  totalRegistrations: number
  capacity: number
  registrationRate: number
  category: string
  status: string
  date: string
  registrationsByDay: { date: string; count: number }[]
}

export interface DashboardStats {
  totalEvents: number
  totalRegistrations: number
  averageRegistrationRate: number
  upcomingEvents: number
  registrationsByCategory: { category: string; count: number }[]
  registrationsByMonth: { month: string; count: number }[]
  topEvents: { eventTitle: string; registrations: number }[]
}

export class AnalyticsService {
  private static instance: AnalyticsService
  private events: Event[] = mockEvents
  private registrations: Registration[] = mockRegistrations

  private constructor() {}

  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService()
    }
    return AnalyticsService.instance
  }

  updateData(events: Event[], registrations: Registration[]) {
    this.events = events
    this.registrations = registrations
  }

  getEventAnalytics(): EventAnalytics[] {
    return this.events.map((event) => {
      const eventRegistrations = this.registrations.filter((reg) => reg.eventId === event.id)
      const registrationRate = event.capacity > 0 ? (eventRegistrations.length / event.capacity) * 100 : 0

      // Generate mock daily registration data
      const registrationsByDay = this.generateDailyRegistrations(eventRegistrations)

      return {
        eventId: event.id,
        eventTitle: event.title,
        totalRegistrations: eventRegistrations.length,
        capacity: event.capacity,
        registrationRate: Math.round(registrationRate),
        category: event.category,
        status: event.status,
        date: event.date,
        registrationsByDay,
      }
    })
  }

  getDashboardStats(): DashboardStats {
    const now = new Date()
    const upcomingEvents = this.events.filter(
      (event) => new Date(event.date) > now && event.status === "published",
    ).length

    // Registrations by category
    const categoryStats = this.events.reduce(
      (acc, event) => {
        const registrationCount = this.registrations.filter((reg) => reg.eventId === event.id).length
        const existing = acc.find((item) => item.category === event.category)

        if (existing) {
          existing.count += registrationCount
        } else {
          acc.push({ category: event.category, count: registrationCount })
        }

        return acc
      },
      [] as { category: string; count: number }[],
    )

    // Registrations by month (mock data for demonstration)
    const registrationsByMonth = [
      { month: "Jan", count: 45 },
      { month: "Feb", count: 67 },
      { month: "Mar", count: 89 },
      { month: "Apr", count: 123 },
      { month: "May", count: 156 },
      { month: "Jun", count: 134 },
    ]

    // Top events by registration count
    const topEvents = this.events
      .map((event) => ({
        eventTitle: event.title,
        registrations: this.registrations.filter((reg) => reg.eventId === event.id).length,
      }))
      .sort((a, b) => b.registrations - a.registrations)
      .slice(0, 5)

    const totalRegistrations = this.registrations.length
    const totalCapacity = this.events.reduce((sum, event) => sum + event.capacity, 0)
    const averageRegistrationRate = totalCapacity > 0 ? (totalRegistrations / totalCapacity) * 100 : 0

    return {
      totalEvents: this.events.length,
      totalRegistrations,
      averageRegistrationRate: Math.round(averageRegistrationRate),
      upcomingEvents,
      registrationsByCategory: categoryStats,
      registrationsByMonth,
      topEvents,
    }
  }

  private generateDailyRegistrations(registrations: Registration[]): { date: string; count: number }[] {
    const dailyData: { [key: string]: number } = {}

    // Generate mock daily registration data over the past 30 days
    const today = new Date()
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]

      // Simulate registration pattern with some randomness
      const baseCount = Math.floor(Math.random() * 5)
      dailyData[dateStr] = baseCount
    }

    return Object.entries(dailyData).map(([date, count]) => ({ date, count }))
  }

  getRegistrationTrends(): { date: string; registrations: number }[] {
    // Generate mock trend data for the past 12 months
    const trends = []
    const now = new Date()

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthName = date.toLocaleDateString("en-US", { month: "short", year: "numeric" })

      // Simulate seasonal trends in registrations
      const baseRegistrations = 50 + Math.floor(Math.random() * 100)
      const seasonalMultiplier = Math.sin((date.getMonth() / 12) * Math.PI * 2) * 0.3 + 1
      const registrations = Math.floor(baseRegistrations * seasonalMultiplier)

      trends.push({
        date: monthName,
        registrations,
      })
    }

    return trends
  }
}

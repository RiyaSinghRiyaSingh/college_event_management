import { type NextRequest, NextResponse } from "next/server"

// Mock data for analytics - in production, calculate from real database
const mockRegistrations = [
  { id: 1, eventId: 1, registeredAt: "2024-01-20T10:30:00Z" },
  { id: 2, eventId: 2, registeredAt: "2024-01-25T14:15:00Z" },
  { id: 3, eventId: 1, registeredAt: "2024-01-26T09:45:00Z" },
  { id: 4, eventId: 3, registeredAt: "2024-02-01T16:20:00Z" },
  { id: 5, eventId: 2, registeredAt: "2024-02-03T11:10:00Z" },
]

const mockEvents = [
  { id: 1, title: "Tech Symposium 2024", category: "Technical", maxCapacity: 200, currentRegistrations: 45 },
  { id: 2, title: "Cultural Night", category: "Cultural", maxCapacity: 300, currentRegistrations: 127 },
  { id: 3, title: "Sports Tournament", category: "Sports", maxCapacity: 150, currentRegistrations: 89 },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type") || "overview"

  switch (type) {
    case "overview":
      return NextResponse.json({
        totalEvents: mockEvents.length,
        totalRegistrations: mockRegistrations.length,
        activeEvents: mockEvents.filter((e) => e.currentRegistrations > 0).length,
        averageCapacityUtilization: Math.round(
          mockEvents.reduce((acc, event) => acc + (event.currentRegistrations / event.maxCapacity) * 100, 0) /
            mockEvents.length,
        ),
      })

    case "events":
      const eventsWithStats = mockEvents.map((event) => ({
        ...event,
        registrationRate: Math.round((event.currentRegistrations / event.maxCapacity) * 100),
        availableSpots: event.maxCapacity - event.currentRegistrations,
      }))
      return NextResponse.json(eventsWithStats)

    case "trends":
      // Generate mock trend data for the last 7 days
      const trends = Array.from({ length: 7 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - (6 - i))
        return {
          date: date.toISOString().split("T")[0],
          registrations: Math.floor(Math.random() * 20) + 5,
        }
      })
      return NextResponse.json(trends)

    case "categories":
      const categoryStats = mockEvents.reduce((acc: any, event) => {
        if (!acc[event.category]) {
          acc[event.category] = { events: 0, registrations: 0 }
        }
        acc[event.category].events += 1
        acc[event.category].registrations += event.currentRegistrations
        return acc
      }, {})

      const categoryData = Object.entries(categoryStats).map(([category, stats]: [string, any]) => ({
        category,
        events: stats.events,
        registrations: stats.registrations,
      }))

      return NextResponse.json(categoryData)

    default:
      return NextResponse.json({ error: "Invalid analytics type" }, { status: 400 })
  }
}

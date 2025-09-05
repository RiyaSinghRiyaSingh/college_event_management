import { type NextRequest, NextResponse } from "next/server"

// Mock events database - in production, use a real database
const events = [
  {
    id: 1,
    title: "Tech Symposium 2024",
    description: "Annual technology symposium featuring latest innovations in AI, Web Development, and Cybersecurity.",
    date: "2024-03-15",
    time: "09:00",
    location: "Main Auditorium",
    category: "Technical",
    maxCapacity: 200,
    currentRegistrations: 45,
    status: "published",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
  {
    id: 2,
    title: "Cultural Night",
    description: "Celebrate diversity with performances, food, and cultural exhibitions from around the world.",
    date: "2024-03-22",
    time: "18:00",
    location: "Student Center",
    category: "Cultural",
    maxCapacity: 300,
    currentRegistrations: 127,
    status: "published",
    createdAt: "2024-01-10T09:00:00Z",
    updatedAt: "2024-01-25T16:45:00Z",
  },
  {
    id: 3,
    title: "Sports Tournament",
    description: "Inter-college sports tournament featuring basketball, soccer, and volleyball competitions.",
    date: "2024-04-05",
    time: "08:00",
    location: "Sports Complex",
    category: "Sports",
    maxCapacity: 150,
    currentRegistrations: 89,
    status: "draft",
    createdAt: "2024-02-01T11:00:00Z",
    updatedAt: "2024-02-01T11:00:00Z",
  },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const category = searchParams.get("category")
  const search = searchParams.get("search")

  let filteredEvents = [...events]

  // Filter by status
  if (status && status !== "all") {
    filteredEvents = filteredEvents.filter((event) => event.status === status)
  }

  // Filter by category
  if (category && category !== "all") {
    filteredEvents = filteredEvents.filter((event) => event.category === category)
  }

  // Search filter
  if (search) {
    const searchLower = search.toLowerCase()
    filteredEvents = filteredEvents.filter(
      (event) =>
        event.title.toLowerCase().includes(searchLower) || event.description.toLowerCase().includes(searchLower),
    )
  }

  return NextResponse.json(filteredEvents)
}

export async function POST(request: NextRequest) {
  try {
    const eventData = await request.json()

    const newEvent = {
      id: events.length + 1,
      ...eventData,
      currentRegistrations: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    events.push(newEvent)

    return NextResponse.json(newEvent, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 })
  }
}

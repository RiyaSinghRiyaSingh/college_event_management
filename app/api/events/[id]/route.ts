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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const eventId = Number.parseInt(params.id)
  const event = events.find((e) => e.id === eventId)

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 })
  }

  return NextResponse.json(event)
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const eventId = Number.parseInt(params.id)
    const eventIndex = events.findIndex((e) => e.id === eventId)

    if (eventIndex === -1) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const updateData = await request.json()
    events[eventIndex] = {
      ...events[eventIndex],
      ...updateData,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json(events[eventIndex])
  } catch (error) {
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const eventId = Number.parseInt(params.id)
  const eventIndex = events.findIndex((e) => e.id === eventId)

  if (eventIndex === -1) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 })
  }

  events.splice(eventIndex, 1)

  return NextResponse.json({ message: "Event deleted successfully" })
}

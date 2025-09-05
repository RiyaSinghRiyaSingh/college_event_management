import { type NextRequest, NextResponse } from "next/server"

// Mock registrations database - in production, use a real database
const registrations = [
  {
    id: 1,
    eventId: 1,
    userId: 2,
    userName: "John Doe",
    userEmail: "student@college.edu",
    status: "confirmed",
    registeredAt: "2024-01-20T10:30:00Z",
    confirmationCode: "TECH2024-001",
  },
  {
    id: 2,
    eventId: 2,
    userId: 3,
    userName: "Jane Smith",
    userEmail: "jane@college.edu",
    status: "confirmed",
    registeredAt: "2024-01-25T14:15:00Z",
    confirmationCode: "CULT2024-002",
  },
]

// Mock events for capacity checking
const events = [
  { id: 1, maxCapacity: 200, currentRegistrations: 45 },
  { id: 2, maxCapacity: 300, currentRegistrations: 127 },
  { id: 3, maxCapacity: 150, currentRegistrations: 89 },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  const eventId = searchParams.get("eventId")

  let filteredRegistrations = [...registrations]

  if (userId) {
    filteredRegistrations = filteredRegistrations.filter((reg) => reg.userId === Number.parseInt(userId))
  }

  if (eventId) {
    filteredRegistrations = filteredRegistrations.filter((reg) => reg.eventId === Number.parseInt(eventId))
  }

  return NextResponse.json(filteredRegistrations)
}

export async function POST(request: NextRequest) {
  try {
    const { eventId, userId, userName, userEmail } = await request.json()

    // Check if user is already registered
    const existingRegistration = registrations.find((reg) => reg.eventId === eventId && reg.userId === userId)

    if (existingRegistration) {
      return NextResponse.json({ error: "Already registered for this event" }, { status: 400 })
    }

    // Check event capacity
    const event = events.find((e) => e.id === eventId)
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    if (event.currentRegistrations >= event.maxCapacity) {
      return NextResponse.json({ error: "Event is full" }, { status: 400 })
    }

    // Create registration
    const newRegistration = {
      id: registrations.length + 1,
      eventId,
      userId,
      userName,
      userEmail,
      status: "confirmed",
      registeredAt: new Date().toISOString(),
      confirmationCode: `EVENT${eventId}-${String(registrations.length + 1).padStart(3, "0")}`,
    }

    registrations.push(newRegistration)

    // Update event capacity
    event.currentRegistrations += 1

    // Send confirmation email (mock)
    await fetch("/api/emails/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "registration_confirmation",
        to: userEmail,
        eventId,
        confirmationCode: newRegistration.confirmationCode,
      }),
    })

    return NextResponse.json(newRegistration, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}

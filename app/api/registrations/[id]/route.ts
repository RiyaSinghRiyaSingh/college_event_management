import { type NextRequest, NextResponse } from "next/server"

// Mock registrations database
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

const events = [
  { id: 1, maxCapacity: 200, currentRegistrations: 45 },
  { id: 2, maxCapacity: 300, currentRegistrations: 127 },
  { id: 3, maxCapacity: 150, currentRegistrations: 89 },
]

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const registrationId = Number.parseInt(params.id)
    const registrationIndex = registrations.findIndex((r) => r.id === registrationId)

    if (registrationIndex === -1) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 })
    }

    const registration = registrations[registrationIndex]

    // Update event capacity
    const event = events.find((e) => e.id === registration.eventId)
    if (event) {
      event.currentRegistrations -= 1
    }

    // Remove registration
    registrations.splice(registrationIndex, 1)

    // Send cancellation email (mock)
    await fetch("/api/emails/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "registration_cancelled",
        to: registration.userEmail,
        eventId: registration.eventId,
      }),
    })

    return NextResponse.json({ message: "Registration cancelled successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to cancel registration" }, { status: 500 })
  }
}

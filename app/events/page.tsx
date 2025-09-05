"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar, Clock, MapPin, Users, Search, Filter, Mail } from "lucide-react"
import { mockEvents, mockRegistrations, type Event, type Registration } from "@/lib/events"
import { EmailService, emailTemplates } from "@/lib/email-service"
import { useRouter } from "next/navigation"

export default function EventsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [events] = useState<Event[]>(mockEvents.filter((event) => event.status === "published"))
  const [registrations, setRegistrations] = useState<Registration[]>(mockRegistrations)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [isRegistering, setIsRegistering] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState<string | null>(null)
  const [emailStatus, setEmailStatus] = useState<string | null>(null)

  if (!user) {
    router.push("/login")
    return null
  }

  const emailService = EmailService.getInstance()

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || event.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const isUserRegistered = (eventId: string) => {
    return registrations.some((reg) => reg.eventId === eventId && reg.userId === user.id)
  }

  const getUserRegistration = (eventId: string) => {
    return registrations.find((reg) => reg.eventId === eventId && reg.userId === user.id)
  }

  const sendConfirmationEmail = async (event: Event, userName: string, userEmail: string) => {
    const template = emailTemplates.registrationConfirmation(
      event.title,
      new Date(event.date).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      new Date(`2000-01-01T${event.time}`).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      event.location,
      userName,
    )

    const emailData = {
      to: userEmail,
      from: "events@college.edu",
      subject: template.subject,
      html: template.html,
      text: template.text,
    }

    const success = await emailService.sendEmail(emailData)
    return success
  }

  const sendCancellationEmail = async (event: Event, userName: string, userEmail: string) => {
    const template = emailTemplates.registrationCancellation(event.title, userName)

    const emailData = {
      to: userEmail,
      from: "events@college.edu",
      subject: template.subject,
      html: template.html,
      text: template.text,
    }

    const success = await emailService.sendEmail(emailData)
    return success
  }

  const handleRegister = async (event: Event) => {
    if (!user || isUserRegistered(event.id)) return

    setIsRegistering(true)
    setEmailStatus("Sending confirmation email...")

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newRegistration: Registration = {
      id: Date.now().toString(),
      eventId: event.id,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      registeredAt: new Date().toISOString(),
      status: "confirmed",
    }

    setRegistrations([...registrations, newRegistration])

    // Send confirmation email
    const emailSent = await sendConfirmationEmail(event, user.name, user.email)

    if (emailSent) {
      setRegistrationSuccess(`Successfully registered for ${event.title}! Confirmation email sent to ${user.email}`)
      setEmailStatus(null)
    } else {
      setRegistrationSuccess(`Successfully registered for ${event.title}! (Email delivery failed)`)
      setEmailStatus("Failed to send confirmation email")
    }

    setSelectedEvent(null)
    setIsRegistering(false)

    // Clear messages after 5 seconds
    setTimeout(() => {
      setRegistrationSuccess(null)
      setEmailStatus(null)
    }, 5000)
  }

  const handleUnregister = async (eventId: string) => {
    if (!user) return

    setIsRegistering(true)
    setEmailStatus("Sending cancellation email...")

    const event = events.find((e) => e.id === eventId) || mockEvents.find((e) => e.id === eventId)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    setRegistrations(registrations.filter((reg) => !(reg.eventId === eventId && reg.userId === user.id)))

    // Send cancellation email
    if (event) {
      const emailSent = await sendCancellationEmail(event, user.name, user.email)

      if (emailSent) {
        setEmailStatus(`Registration cancelled. Confirmation email sent to ${user.email}`)
      } else {
        setEmailStatus("Registration cancelled (Email delivery failed)")
      }
    }

    setIsRegistering(false)

    // Clear message after 3 seconds
    setTimeout(() => setEmailStatus(null), 3000)
  }

  const getCategoryColor = (category: Event["category"]) => {
    switch (category) {
      case "technical":
        return "bg-blue-100 text-blue-800"
      case "cultural":
        return "bg-purple-100 text-purple-800"
      case "sports":
        return "bg-orange-100 text-orange-800"
      case "academic":
        return "bg-indigo-100 text-indigo-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getAvailableSpots = (event: Event) => {
    return event.capacity - event.registrations
  }

  const isEventFull = (event: Event) => {
    return getAvailableSpots(event) <= 0
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">College Events</h1>
          <p className="text-gray-600 mt-2">Discover and register for upcoming events</p>
        </div>

        {registrationSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <Mail className="h-4 w-4" />
            <AlertDescription className="text-green-800">{registrationSuccess}</AlertDescription>
          </Alert>
        )}

        {emailStatus && (
          <Alert className="mb-6 bg-blue-50 border-blue-200">
            <Mail className="h-4 w-4" />
            <AlertDescription className="text-blue-800">{emailStatus}</AlertDescription>
          </Alert>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="sm:max-w-xs">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="academic">Academic</SelectItem>
              <SelectItem value="cultural">Cultural</SelectItem>
              <SelectItem value="sports">Sports</SelectItem>
              <SelectItem value="technical">Technical</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Events Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const isRegistered = isUserRegistered(event.id)
            const isFull = isEventFull(event)
            const availableSpots = getAvailableSpots(event)

            return (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge className={getCategoryColor(event.category)}>{event.category}</Badge>
                    {isRegistered && <Badge className="bg-green-100 text-green-800">Registered</Badge>}
                  </div>
                  <CardTitle className="text-xl text-balance">{event.title}</CardTitle>
                  <CardDescription className="text-pretty">{event.description}</CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      {new Date(event.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      {new Date(`2000-01-01T${event.time}`).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      {event.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      {availableSpots > 0 ? (
                        <span>{availableSpots} spots available</span>
                      ) : (
                        <span className="text-red-600 font-medium">Event Full</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="flex-1 bg-transparent">
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="text-2xl">{event.title}</DialogTitle>
                          <DialogDescription>
                            <Badge className={getCategoryColor(event.category)} variant="secondary">
                              {event.category}
                            </Badge>
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          <p className="text-gray-700">{event.description}</p>

                          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center text-sm">
                              <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                              <span>
                                {new Date(event.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <Clock className="h-4 w-4 mr-2 text-gray-500" />
                              <span>
                                {new Date(`2000-01-01T${event.time}`).toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "2-digit",
                                  hour12: true,
                                })}
                              </span>
                            </div>
                            <div className="flex items-center text-sm">
                              <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                              <span>{event.location}</span>
                            </div>
                            <div className="flex items-center text-sm">
                              <Users className="h-4 w-4 mr-2 text-gray-500" />
                              <span>
                                {event.registrations}/{event.capacity} registered
                              </span>
                            </div>
                          </div>

                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-center text-sm text-blue-800">
                              <Mail className="h-4 w-4 mr-2" />
                              <span>Email confirmation will be sent upon registration</span>
                            </div>
                          </div>

                          <div className="flex justify-end space-x-2">
                            {isRegistered ? (
                              <Button
                                variant="outline"
                                onClick={() => handleUnregister(event.id)}
                                disabled={isRegistering}
                              >
                                {isRegistering ? "Unregistering..." : "Unregister"}
                              </Button>
                            ) : (
                              <Button onClick={() => handleRegister(event)} disabled={isFull || isRegistering}>
                                {isRegistering ? "Registering..." : isFull ? "Event Full" : "Register Now"}
                              </Button>
                            )}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {isRegistered ? (
                      <Button
                        variant="outline"
                        onClick={() => handleUnregister(event.id)}
                        disabled={isRegistering}
                        className="flex-1"
                      >
                        {isRegistering ? "..." : "Unregister"}
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleRegister(event)}
                        disabled={isFull || isRegistering}
                        className="flex-1"
                      >
                        {isRegistering ? "..." : isFull ? "Full" : "Register"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No events found matching your criteria.</p>
          </div>
        )}

        {/* My Registrations Section */}
        {registrations.filter((reg) => reg.userId === user.id).length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Registrations</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {registrations
                .filter((reg) => reg.userId === user.id)
                .map((registration) => {
                  const event =
                    events.find((e) => e.id === registration.eventId) ||
                    mockEvents.find((e) => e.id === registration.eventId)
                  if (!event) return null

                  return (
                    <Card key={registration.id} className="border-green-200">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg">{event.title}</CardTitle>
                          <Badge className="bg-green-100 text-green-800">{registration.status}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            {new Date(event.date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-2" />
                            {event.time}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {event.location}
                          </div>
                          <div className="flex items-center text-blue-600">
                            <Mail className="h-4 w-4 mr-2" />
                            Confirmation sent
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                          Registered on {new Date(registration.registeredAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

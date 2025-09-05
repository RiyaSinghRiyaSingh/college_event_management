export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  capacity: number
  registrations: number
  category: "academic" | "cultural" | "sports" | "technical" | "other"
  status: "draft" | "published" | "cancelled"
  createdAt: string
  updatedAt: string
}

export interface Registration {
  id: string
  eventId: string
  userId: string
  userName: string
  userEmail: string
  registeredAt: string
  status: "confirmed" | "pending" | "cancelled"
}

// Mock data for events
export const mockEvents: Event[] = [
  {
    id: "1",
    title: "Annual Tech Fest 2024",
    description:
      "Join us for the biggest technology festival of the year featuring coding competitions, tech talks, and innovation showcases.",
    date: "2024-03-15",
    time: "09:00",
    location: "Main Auditorium",
    capacity: 500,
    registrations: 342,
    category: "technical",
    status: "published",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
  {
    id: "2",
    title: "Cultural Night",
    description: "An evening of music, dance, and cultural performances by talented students from various departments.",
    date: "2024-03-22",
    time: "18:00",
    location: "Open Air Theatre",
    capacity: 800,
    registrations: 156,
    category: "cultural",
    status: "published",
    createdAt: "2024-01-10T09:00:00Z",
    updatedAt: "2024-01-18T16:45:00Z",
  },
  {
    id: "3",
    title: "Sports Championship",
    description: "Inter-department sports competition including cricket, football, basketball, and athletics.",
    date: "2024-04-05",
    time: "08:00",
    location: "Sports Complex",
    capacity: 200,
    registrations: 89,
    category: "sports",
    status: "draft",
    createdAt: "2024-01-25T11:00:00Z",
    updatedAt: "2024-01-25T11:00:00Z",
  },
]

// Mock data for registrations
export const mockRegistrations: Registration[] = [
  {
    id: "1",
    eventId: "1",
    userId: "2",
    userName: "John Doe",
    userEmail: "student@college.edu",
    registeredAt: "2024-01-22T10:30:00Z",
    status: "confirmed",
  },
  {
    id: "2",
    eventId: "1",
    userId: "3",
    userName: "Jane Smith",
    userEmail: "jane.smith@college.edu",
    registeredAt: "2024-01-23T14:15:00Z",
    status: "confirmed",
  },
  {
    id: "3",
    eventId: "2",
    userId: "2",
    userName: "John Doe",
    userEmail: "student@college.edu",
    registeredAt: "2024-01-20T09:45:00Z",
    status: "confirmed",
  },
]

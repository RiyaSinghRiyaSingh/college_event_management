import { type NextRequest, NextResponse } from "next/server"

// Mock user database - in production, use a real database
const users = [
  { id: 1, email: "admin@college.edu", password: "admin123", role: "admin", name: "Admin User" },
  { id: 2, email: "student@college.edu", password: "student123", role: "student", name: "John Doe" },
  { id: 3, email: "jane@college.edu", password: "student123", role: "student", name: "Jane Smith" },
]

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role = "student" } = await request.json()

    // Check if user already exists
    const existingUser = users.find((u) => u.email === email)
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Create new user
    const newUser = {
      id: users.length + 1,
      email,
      password, // In production, hash the password
      name,
      role,
    }

    users.push(newUser)

    // Generate token
    const token = btoa(JSON.stringify({ id: newUser.id, email: newUser.email, role: newUser.role }))

    return NextResponse.json({
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
      token,
    })
  } catch (error) {
    return NextResponse.json({ error: "Signup failed" }, { status: 500 })
  }
}

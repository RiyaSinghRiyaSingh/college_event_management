import { type NextRequest, NextResponse } from "next/server"

// Mock user database - in production, use a real database
const users = [
  { id: 1, email: "admin@college.edu", password: "admin123", role: "admin", name: "Admin User" },
  { id: 2, email: "student@college.edu", password: "student123", role: "student", name: "John Doe" },
  { id: 3, email: "jane@college.edu", password: "student123", role: "student", name: "Jane Smith" },
]

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Find user
    const user = users.find((u) => u.email === email && u.password === password)

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // In production, use proper JWT tokens
    const token = btoa(JSON.stringify({ id: user.id, email: user.email, role: user.role }))

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    })
  } catch (error) {
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}

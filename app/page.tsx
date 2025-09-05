"use client"

import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Users, BarChart3, GraduationCap, Mail } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const { user, logout } = useAuth()

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <GraduationCap className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-900 mb-4">College Event Management</h1>
            <p className="text-xl text-gray-600 mb-8">
              Platform for organizing and registering for college events and fests
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Calendar className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Event Management</CardTitle>
                <CardDescription>Create and manage college events and fests</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Student Registration</CardTitle>
                <CardDescription>Easy registration with email confirmations</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <BarChart3 className="h-8 w-8 text-purple-600 mb-2" />
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>Track registrations and event performance</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">College Events</h1>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user.name}</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{user.role}</span>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {user.role === "admin" && (
            <>
              <Link href="/admin/events">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <Calendar className="h-8 w-8 text-blue-600 mb-2" />
                    <CardTitle>Manage Events</CardTitle>
                    <CardDescription>Create and update college events</CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link href="/admin/analytics">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <BarChart3 className="h-8 w-8 text-purple-600 mb-2" />
                    <CardTitle>Analytics</CardTitle>
                    <CardDescription>View registration statistics</CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link href="/admin/emails">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <Mail className="h-8 w-8 text-green-600 mb-2" />
                    <CardTitle>Email Management</CardTitle>
                    <CardDescription>View sent emails and activity</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </>
          )}

          <Link href="/events">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <Users className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Browse Events</CardTitle>
                <CardDescription>View and register for events</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  )
}

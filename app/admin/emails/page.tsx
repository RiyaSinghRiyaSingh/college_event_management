"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Mail, Eye, Trash2, RefreshCw } from "lucide-react"
import { EmailService, type EmailData } from "@/lib/email-service"
import { useRouter } from "next/navigation"

export default function AdminEmailsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [emails, setEmails] = useState<EmailData[]>([])
  const [selectedEmail, setSelectedEmail] = useState<EmailData | null>(null)

  const emailService = EmailService.getInstance()

  useEffect(() => {
    if (user?.role !== "admin") {
      router.push("/")
      return
    }
    loadEmails()
  }, [user])

  const loadEmails = () => {
    const sentEmails = emailService.getSentEmails()
    setEmails(sentEmails.reverse()) // Show newest first
  }

  const clearAllEmails = () => {
    emailService.clearSentEmails()
    setEmails([])
  }

  const getEmailTypeFromSubject = (subject: string) => {
    if (subject.includes("Registration Confirmed")) return "confirmation"
    if (subject.includes("Registration Cancelled")) return "cancellation"
    if (subject.includes("Reminder")) return "reminder"
    return "other"
  }

  const getEmailTypeBadge = (type: string) => {
    switch (type) {
      case "confirmation":
        return "bg-green-100 text-green-800"
      case "cancellation":
        return "bg-red-100 text-red-800"
      case "reminder":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Email Management</h1>
            <p className="text-gray-600 mt-2">View sent emails and email activity</p>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" onClick={loadEmails}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" onClick={clearAllEmails}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>
        </div>

        {/* Email Statistics */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Total Emails</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emails.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Confirmations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {emails.filter((email) => getEmailTypeFromSubject(email.subject) === "confirmation").length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Cancellations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {emails.filter((email) => getEmailTypeFromSubject(email.subject) === "cancellation").length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Reminders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {emails.filter((email) => getEmailTypeFromSubject(email.subject) === "reminder").length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Email List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="h-5 w-5 mr-2" />
              Sent Emails
            </CardTitle>
            <CardDescription>Recent email activity and confirmations sent to students</CardDescription>
          </CardHeader>
          <CardContent>
            {emails.length === 0 ? (
              <div className="text-center py-8">
                <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No emails sent yet</p>
                <p className="text-sm text-gray-400">
                  Email confirmations will appear here when students register for events
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {emails.map((email, index) => {
                  const emailType = getEmailTypeFromSubject(email.subject)

                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge className={getEmailTypeBadge(emailType)}>{emailType}</Badge>
                          <span className="text-sm text-gray-500">to {email.to}</span>
                        </div>
                        <h4 className="font-medium text-gray-900">{email.subject}</h4>
                        <p className="text-sm text-gray-500">From: {email.from}</p>
                      </div>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedEmail(email)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{email.subject}</DialogTitle>
                            <DialogDescription>
                              From: {email.from} | To: {email.to}
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <h4 className="font-medium mb-2">Plain Text Version:</h4>
                              <pre className="text-sm whitespace-pre-wrap text-gray-700">{email.text}</pre>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-lg">
                              <h4 className="font-medium mb-2">HTML Preview:</h4>
                              <div
                                className="border rounded p-4 bg-white"
                                dangerouslySetInnerHTML={{ __html: email.html }}
                              />
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { Switch } from "@/components/ui/switch"
import { Loader2 } from "lucide-react"

export function NotificationSettings() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const [emailNotifications, setEmailNotifications] = useState({
    meetingReminders: true,
    meetingInvites: true,
    meetingCancellations: true,
    meetingRecordings: true,
  })
  const [browserNotifications, setBrowserNotifications] = useState({
    meetingReminders: true,
    participantJoined: true,
    chatMessages: true,
    handRaised: true,
  })

  async function onSubmit() {
    setIsLoading(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Check if browser notifications are supported and request permission if needed
      if (
        "Notification" in window &&
        Notification.permission !== "granted" &&
        Object.values(browserNotifications).some(Boolean)
      ) {
        await Notification.requestPermission()
      }

      toast({
        title: "Notification settings updated",
        description: "Your notification preferences have been saved successfully.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: "Could not update notification settings. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Email Notifications</h3>
            <p className="text-sm text-muted-foreground">Manage the emails you receive</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Meeting Reminders</h4>
                <p className="text-sm text-muted-foreground">Receive email reminders before scheduled meetings</p>
              </div>
              <Switch
                checked={emailNotifications.meetingReminders}
                onCheckedChange={(checked) =>
                  setEmailNotifications({ ...emailNotifications, meetingReminders: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Meeting Invitations</h4>
                <p className="text-sm text-muted-foreground">Receive emails when you're invited to meetings</p>
              </div>
              <Switch
                checked={emailNotifications.meetingInvites}
                onCheckedChange={(checked) => setEmailNotifications({ ...emailNotifications, meetingInvites: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Meeting Cancellations</h4>
                <p className="text-sm text-muted-foreground">Receive emails when meetings are cancelled</p>
              </div>
              <Switch
                checked={emailNotifications.meetingCancellations}
                onCheckedChange={(checked) =>
                  setEmailNotifications({ ...emailNotifications, meetingCancellations: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Meeting Recordings</h4>
                <p className="text-sm text-muted-foreground">Receive emails when meeting recordings are available</p>
              </div>
              <Switch
                checked={emailNotifications.meetingRecordings}
                onCheckedChange={(checked) =>
                  setEmailNotifications({ ...emailNotifications, meetingRecordings: checked })
                }
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Browser Notifications</h3>
            <p className="text-sm text-muted-foreground">Manage browser push notifications</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Meeting Reminders</h4>
                <p className="text-sm text-muted-foreground">Receive browser notifications before scheduled meetings</p>
              </div>
              <Switch
                checked={browserNotifications.meetingReminders}
                onCheckedChange={(checked) =>
                  setBrowserNotifications({ ...browserNotifications, meetingReminders: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Participant Joined</h4>
                <p className="text-sm text-muted-foreground">Receive notifications when participants join meetings</p>
              </div>
              <Switch
                checked={browserNotifications.participantJoined}
                onCheckedChange={(checked) =>
                  setBrowserNotifications({ ...browserNotifications, participantJoined: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Chat Messages</h4>
                <p className="text-sm text-muted-foreground">Receive notifications for new chat messages</p>
              </div>
              <Switch
                checked={browserNotifications.chatMessages}
                onCheckedChange={(checked) =>
                  setBrowserNotifications({ ...browserNotifications, chatMessages: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="font-medium">Hand Raised</h4>
                <p className="text-sm text-muted-foreground">
                  Receive notifications when participants raise their hand
                </p>
              </div>
              <Switch
                checked={browserNotifications.handRaised}
                onCheckedChange={(checked) => setBrowserNotifications({ ...browserNotifications, handRaised: checked })}
              />
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button onClick={onSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

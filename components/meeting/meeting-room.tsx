"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { MeetingControls } from "@/components/meeting/meeting-controls"
import { ParticipantGrid } from "@/components/meeting/participant-grid"
import { ChatPanel } from "@/components/meeting/chat-panel"
import { MeetingHeader } from "@/components/meeting/meeting-header"
import { MeetingInfo } from "@/components/meeting/meeting-info"
import { useToast } from "@/components/ui/use-toast"
import { initializeSocket, joinMeeting, leaveMeeting, getSocket } from "@/lib/socket"
import { WebRTCService } from "@/lib/webrtc"
import type { User } from "next-auth"

interface MeetingRoomProps {
  meetingId: string
  user: User
}

interface Participant {
  id: string
  name: string
  isSelf: boolean
  isMuted: boolean
  isVideoOn: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
  stream?: MediaStream
}

interface Message {
  id: string
  senderId: string
  senderName: string
  message: string
  isPrivate: boolean
  recipientId?: string
  timestamp: Date
}

export function MeetingRoom({ meetingId, user }: MeetingRoomProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isHandRaised, setIsHandRaised] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const socketRef = useRef<any>(null)
  const webRTCRef = useRef<WebRTCService | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordedChunksRef = useRef<BlobPart[]>([])
  const screenStreamRef = useRef<MediaStream | null>(null)

  // Initialize socket and WebRTC
  useEffect(() => {
    if (!user.id || !user.name) return

    // Initialize socket
    const socket = initializeSocket(user.id, user.name)
    socketRef.current = socket

    // Join meeting
    joinMeeting(meetingId)

    // Add self as participant
    const selfParticipant: Participant = {
      id: user.id,
      name: user.name,
      isSelf: true,
      isMuted: false,
      isVideoOn: true,
      isScreenSharing: false,
      isHandRaised: false,
    }
    setParticipants([selfParticipant])

    // Initialize WebRTC
    const handleRemoteStream = (userId: string, stream: MediaStream) => {
      setParticipants((prev) => {
        const participantIndex = prev.findIndex((p) => p.id === userId)
        if (participantIndex !== -1) {
          const updatedParticipants = [...prev]
          updatedParticipants[participantIndex] = {
            ...updatedParticipants[participantIndex],
            stream,
          }
          return updatedParticipants
        }
        return prev
      })
    }

    const handleDataChannelMessage = (userId: string, message: any) => {
      console.log("Data channel message:", userId, message)
      // Handle data channel messages if needed
    }

    const initWebRTC = async () => {
      try {
        const webRTC = new WebRTCService(socket, meetingId, user.id, handleRemoteStream, handleDataChannelMessage)
        webRTCRef.current = webRTC

        // Initialize local stream
        const localStream = await webRTC.initialize()
        if (localVideoRef.current && localStream) {
          localVideoRef.current.srcObject = localStream

          // Update self participant with stream
          setParticipants((prev) => {
            const selfIndex = prev.findIndex((p) => p.isSelf)
            if (selfIndex !== -1) {
              const updatedParticipants = [...prev]
              updatedParticipants[selfIndex] = {
                ...updatedParticipants[selfIndex],
                stream: localStream,
              }
              return updatedParticipants
            }
            return prev
          })
        }
      } catch (error) {
        console.error("Error initializing WebRTC:", error)
        toast({
          variant: "destructive",
          title: "Camera/Microphone access denied",
          description: "Please allow access to your camera and microphone to join the meeting.",
        })
      }
    }

    initWebRTC()

    // Socket event listeners
    socket.on("user-joined", ({ userId, userName, isMuted, isVideoOn, isHandRaised }) => {
      console.log(`User joined: ${userName} (${userId})`)

      // Add new participant
      setParticipants((prev) => [
        ...prev,
        {
          id: userId,
          name: userName,
          isSelf: false,
          isMuted,
          isVideoOn,
          isScreenSharing: false,
          isHandRaised,
        },
      ])

      // Show toast notification
      toast({
        title: "Participant joined",
        description: `${userName} has joined the meeting.`,
      })
    })

    socket.on("user-left", ({ userId, userName }) => {
      console.log(`User left: ${userName} (${userId})`)

      // Remove participant
      setParticipants((prev) => prev.filter((p) => p.id !== userId))

      // Show toast notification
      toast({
        title: "Participant left",
        description: `${userName} has left the meeting.`,
      })
    })

    socket.on("meeting-participants", ({ participants: meetingParticipants }) => {
      console.log("Meeting participants:", meetingParticipants)

      // Add existing participants (excluding self)
      const otherParticipants = Object.entries(meetingParticipants)
        .filter(([id]) => id !== user.id)
        .map(([id, data]: [string, any]) => ({
          id,
          name: data.userName,
          isSelf: false,
          isMuted: data.isMuted,
          isVideoOn: data.isVideoOn,
          isScreenSharing: false,
          isHandRaised: data.isHandRaised,
        }))

      setParticipants((prev) => {
        const self = prev.find((p) => p.isSelf)
        return self ? [self, ...otherParticipants] : otherParticipants
      })
    })

    socket.on("chat-history", ({ messages: chatHistory }) => {
      console.log("Chat history:", chatHistory)
      setMessages(chatHistory)
    })

    socket.on("chat-message", (message) => {
      console.log("New chat message:", message)
      setMessages((prev) => [...prev, message])

      // Show notification if chat is closed
      if (!isChatOpen) {
        toast({
          title: `New message from ${message.senderName}`,
          description: message.isPrivate ? "(Private message)" : message.message.substring(0, 50),
          action: <button onClick={() => setIsChatOpen(true)}>View</button>,
        })
      }
    })

    socket.on("hand-raised", ({ userId, userName, isRaised }) => {
      console.log(`Hand raised: ${userName} (${userId}), isRaised: ${isRaised}`)

      // Update participant
      setParticipants((prev) => {
        return prev.map((p) => {
          if (p.id === userId) {
            return { ...p, isHandRaised: isRaised }
          }
          return p
        })
      })

      // Show toast notification
      if (isRaised) {
        toast({
          title: "Hand raised",
          description: `${userName} raised their hand.`,
        })
      }
    })

    socket.on("audio-toggled", ({ userId, isMuted }) => {
      console.log(`Audio toggled: ${userId}, isMuted: ${isMuted}`)

      // Update participant
      setParticipants((prev) => {
        return prev.map((p) => {
          if (p.id === userId) {
            return { ...p, isMuted }
          }
          return p
        })
      })
    })

    socket.on("video-toggled", ({ userId, isVideoOn }) => {
      console.log(`Video toggled: ${userId}, isVideoOn: ${isVideoOn}`)

      // Update participant
      setParticipants((prev) => {
        return prev.map((p) => {
          if (p.id === userId) {
            return { ...p, isVideoOn }
          }
          return p
        })
      })
    })

    // Clean up on unmount
    return () => {
      // Leave meeting
      leaveMeeting(meetingId)

      // Clean up WebRTC
      if (webRTCRef.current) {
        webRTCRef.current.cleanup()
      }

      // Stop screen sharing if active
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop())
      }

      // Stop recording if active
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop()
      }

      // Remove socket event listeners
      socket.off("user-joined")
      socket.off("user-left")
      socket.off("meeting-participants")
      socket.off("chat-history")
      socket.off("chat-message")
      socket.off("hand-raised")
      socket.off("audio-toggled")
      socket.off("video-toggled")
    }
  }, [meetingId, user.id, user.name, toast, isChatOpen])

  const toggleMute = useCallback(() => {
    const newMutedState = !isMuted
    setIsMuted(newMutedState)

    // Update WebRTC
    if (webRTCRef.current) {
      webRTCRef.current.toggleAudio(!newMutedState)
    }

    // Notify other participants
    const socket = getSocket()
    socket.emit("toggle-audio", {
      meetingId,
      isMuted: newMutedState,
    })
  }, [isMuted, meetingId])

  const toggleVideo = useCallback(() => {
    const newVideoState = !isVideoOn
    setIsVideoOn(newVideoState)

    // Update WebRTC
    if (webRTCRef.current) {
      webRTCRef.current.toggleVideo(newVideoState)
    }

    // Notify other participants
    const socket = getSocket()
    socket.emit("toggle-video", {
      meetingId,
      isVideoOn: newVideoState,
    })
  }, [isVideoOn, meetingId])

  const toggleScreenShare = useCallback(async () => {
    try {
      if (isScreenSharing) {
        // Stop screen sharing
        if (webRTCRef.current) {
          await webRTCRef.current.stopScreenShare()
        }

        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach((track) => track.stop())
          screenStreamRef.current = null
        }
      } else {
        // Start screen sharing
        if (webRTCRef.current) {
          const screenStream = await webRTCRef.current.startScreenShare()
          screenStreamRef.current = screenStream

          // Handle when user stops screen sharing via browser UI
          if (screenStream && screenStream.getVideoTracks().length > 0) {
            screenStream.getVideoTracks()[0].onended = () => {
              setIsScreenSharing(false)
              if (webRTCRef.current) {
                webRTCRef.current.stopScreenShare()
              }
            }
          }
        }
      }

      setIsScreenSharing(!isScreenSharing)
    } catch (error) {
      console.error("Error toggling screen share:", error)
      toast({
        variant: "destructive",
        title: "Screen sharing failed",
        description: "Could not start or stop screen sharing. Please try again.",
      })
    }
  }, [isScreenSharing, toast])

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop()
      }
    } else {
      // Start recording
      try {
        if (localVideoRef.current && localVideoRef.current.srcObject) {
          const stream = localVideoRef.current.srcObject as MediaStream

          const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" })
          mediaRecorderRef.current = mediaRecorder

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              recordedChunksRef.current.push(event.data)
            }
          }

          mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunksRef.current, { type: "video/webm" })
            recordedChunksRef.current = []

            // Create download link
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.style.display = "none"
            a.href = url
            a.download = `meeting-${meetingId}-${new Date().toISOString()}.webm`
            document.body.appendChild(a)
            a.click()

            // Clean up
            setTimeout(() => {
              document.body.removeChild(a)
              window.URL.revokeObjectURL(url)
            }, 100)

            toast({
              title: "Recording saved",
              description: "Your recording has been saved to your downloads folder.",
            })
          }

          // Start recording
          mediaRecorder.start()
          toast({
            title: "Recording started",
            description: "The meeting is now being recorded.",
          })
        }
      } catch (error) {
        console.error("Error starting recording:", error)
        toast({
          variant: "destructive",
          title: "Recording failed",
          description: "Could not start recording. Please try again.",
        })
        return
      }
    }

    setIsRecording(!isRecording)
  }, [isRecording, meetingId, toast])

  const toggleHandRaise = useCallback(() => {
    const newHandRaiseState = !isHandRaised
    setIsHandRaised(newHandRaiseState)

    // Update participant
    setParticipants((prev) => {
      return prev.map((p) => {
        if (p.isSelf) {
          return { ...p, isHandRaised: newHandRaiseState }
        }
        return p
      })
    })

    // Notify other participants
    const socket = getSocket()
    socket.emit("raise-hand", {
      meetingId,
      isRaised: newHandRaiseState,
    })
  }, [isHandRaised, meetingId])

  const leaveMeetingHandler = useCallback(() => {
    // Leave meeting
    leaveMeeting(meetingId)

    // Clean up WebRTC
    if (webRTCRef.current) {
      webRTCRef.current.cleanup()
    }

    // Navigate to dashboard
    router.push("/dashboard")
  }, [meetingId, router])

  const sendMessage = useCallback(
    (text: string, isPrivate = false, recipientId?: string) => {
      const socket = getSocket()
      socket.emit("chat-message", {
        meetingId,
        message: text,
        isPrivate,
        recipientId,
      })

      // Add message to local state immediately for better UX
      const newMessage = {
        id: Date.now().toString(),
        senderId: user.id,
        senderName: user.name || "You",
        message: text,
        isPrivate,
        recipientId,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, newMessage])
    },
    [meetingId, user.id, user.name],
  )

  return (
    <div className="flex flex-col h-screen bg-background">
      <MeetingHeader meetingId={meetingId} onInfoToggle={() => setIsInfoOpen(!isInfoOpen)} isInfoOpen={isInfoOpen} />

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 flex flex-col overflow-hidden">
          {isInfoOpen && (
            <MeetingInfo meetingId={meetingId} participants={participants} onClose={() => setIsInfoOpen(false)} />
          )}

          <div className="flex-1 p-4 overflow-hidden">
            <ParticipantGrid participants={participants} localVideoRef={localVideoRef} isVideoOn={isVideoOn} />
          </div>

          <MeetingControls
            isMuted={isMuted}
            isVideoOn={isVideoOn}
            isScreenSharing={isScreenSharing}
            isRecording={isRecording}
            isHandRaised={isHandRaised}
            isChatOpen={isChatOpen}
            onMuteToggle={toggleMute}
            onVideoToggle={toggleVideo}
            onScreenShareToggle={toggleScreenShare}
            onRecordingToggle={toggleRecording}
            onHandRaiseToggle={toggleHandRaise}
            onChatToggle={() => setIsChatOpen(!isChatOpen)}
            onLeaveMeeting={leaveMeetingHandler}
          />
        </main>

        {isChatOpen && (
          <ChatPanel
            messages={messages}
            participants={participants}
            onSendMessage={sendMessage}
            onClose={() => setIsChatOpen(false)}
          />
        )}
      </div>
    </div>
  )
}

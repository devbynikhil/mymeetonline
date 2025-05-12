import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

export const initializeSocket = (userId: string, userName: string) => {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "", {
      auth: {
        userId,
        userName,
      },
      path: "/api/socket",
    })

    socket.on("connect", () => {
      console.log("Socket connected")
    })

    socket.on("disconnect", () => {
      console.log("Socket disconnected")
    })

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err)
    })
  }

  return socket
}

export const getSocket = () => {
  if (!socket) {
    throw new Error("Socket not initialized. Call initializeSocket first.")
  }
  return socket
}

export const joinMeeting = (meetingId: string) => {
  const socket = getSocket()
  socket.emit("join-meeting", { meetingId })
}

export const leaveMeeting = (meetingId: string) => {
  const socket = getSocket()
  socket.emit("leave-meeting", { meetingId })
}

export const sendChatMessage = (meetingId: string, message: string, isPrivate: boolean, recipientId?: string) => {
  const socket = getSocket()
  socket.emit("chat-message", {
    meetingId,
    message,
    isPrivate,
    recipientId,
  })
}

export const raiseHand = (meetingId: string, isRaised: boolean) => {
  const socket = getSocket()
  socket.emit("raise-hand", {
    meetingId,
    isRaised,
  })
}

export const toggleAudio = (meetingId: string, isMuted: boolean) => {
  const socket = getSocket()
  socket.emit("toggle-audio", {
    meetingId,
    isMuted,
  })
}

export const toggleVideo = (meetingId: string, isVideoOn: boolean) => {
  const socket = getSocket()
  socket.emit("toggle-video", {
    meetingId,
    isVideoOn,
  })
}

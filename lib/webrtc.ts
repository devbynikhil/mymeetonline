type PeerConnection = RTCPeerConnection
type MediaStream = MediaStream
type DataChannel = RTCDataChannel

interface PeerConnectionsMap {
  [userId: string]: {
    connection: PeerConnection
    dataChannel?: DataChannel
  }
}

export class WebRTCService {
  private peerConnections: PeerConnectionsMap = {}
  private localStream: MediaStream | null = null
  private socket: any
  private meetingId: string
  private userId: string
  private iceServers: RTCIceServer[]

  private onRemoteStreamCallback: (userId: string, stream: MediaStream) => void
  private onDataChannelMessageCallback: (userId: string, message: any) => void

  constructor(
    socket: any,
    meetingId: string,
    userId: string,
    onRemoteStream: (userId: string, stream: MediaStream) => void,
    onDataChannelMessage: (userId: string, message: any) => void,
  ) {
    this.socket = socket
    this.meetingId = meetingId
    this.userId = userId
    this.onRemoteStreamCallback = onRemoteStream
    this.onDataChannelMessageCallback = onDataChannelMessage

    // STUN servers for NAT traversal
    this.iceServers = [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun2.l.google.com:19302" },
      { urls: "stun:stun3.l.google.com:19302" },
      { urls: "stun:stun4.l.google.com:19302" },
    ]

    this.setupSocketListeners()
  }

  private setupSocketListeners() {
    // When a new user joins, create an offer
    this.socket.on("user-joined", async ({ userId }: { userId: string }) => {
      console.log(`User joined: ${userId}`)
      await this.createPeerConnection(userId)
      await this.createOffer(userId)
    })

    // When receiving an offer, create an answer
    this.socket.on("offer", async ({ userId, sdp }: { userId: string; sdp: RTCSessionDescriptionInit }) => {
      console.log(`Received offer from: ${userId}`)
      await this.createPeerConnection(userId)
      await this.handleOffer(userId, sdp)
    })

    // When receiving an answer, set remote description
    this.socket.on("answer", async ({ userId, sdp }: { userId: string; sdp: RTCSessionDescriptionInit }) => {
      console.log(`Received answer from: ${userId}`)
      await this.handleAnswer(userId, sdp)
    })

    // When receiving an ICE candidate, add it to the peer connection
    this.socket.on(
      "ice-candidate",
      async ({ userId, candidate }: { userId: string; candidate: RTCIceCandidateInit }) => {
        console.log(`Received ICE candidate from: ${userId}`)
        await this.handleIceCandidate(userId, candidate)
      },
    )

    // When a user leaves, clean up their peer connection
    this.socket.on("user-left", ({ userId }: { userId: string }) => {
      console.log(`User left: ${userId}`)
      this.removePeerConnection(userId)
    })
  }

  async initialize() {
    try {
      // Get user media (camera and microphone)
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      })

      return this.localStream
    } catch (error) {
      console.error("Error accessing media devices:", error)
      throw error
    }
  }

  async createPeerConnection(userId: string) {
    if (this.peerConnections[userId]) {
      console.log(`Peer connection with ${userId} already exists`)
      return
    }

    try {
      const peerConnection = new RTCPeerConnection({
        iceServers: this.iceServers,
      })

      // Create data channel for messages
      const dataChannel = peerConnection.createDataChannel("messages")
      dataChannel.onmessage = (event) => {
        const message = JSON.parse(event.data)
        this.onDataChannelMessageCallback(userId, message)
      }

      // Add local stream tracks to the peer connection
      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, this.localStream!)
        })
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.socket.emit("ice-candidate", {
            meetingId: this.meetingId,
            targetUserId: userId,
            candidate: event.candidate,
          })
        }
      }

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          this.onRemoteStreamCallback(userId, event.streams[0])
        }
      }

      // Handle data channel when received from remote peer
      peerConnection.ondatachannel = (event) => {
        const receiveChannel = event.channel
        receiveChannel.onmessage = (messageEvent) => {
          const message = JSON.parse(messageEvent.data)
          this.onDataChannelMessageCallback(userId, message)
        }
      }

      this.peerConnections[userId] = {
        connection: peerConnection,
        dataChannel,
      }

      console.log(`Created peer connection with ${userId}`)
    } catch (error) {
      console.error(`Error creating peer connection with ${userId}:`, error)
      throw error
    }
  }

  async createOffer(userId: string) {
    try {
      const peerConnection = this.peerConnections[userId]?.connection
      if (!peerConnection) {
        throw new Error(`No peer connection exists for ${userId}`)
      }

      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)

      this.socket.emit("offer", {
        meetingId: this.meetingId,
        targetUserId: userId,
        sdp: offer,
      })

      console.log(`Sent offer to ${userId}`)
    } catch (error) {
      console.error(`Error creating offer for ${userId}:`, error)
      throw error
    }
  }

  async handleOffer(userId: string, sdp: RTCSessionDescriptionInit) {
    try {
      const peerConnection = this.peerConnections[userId]?.connection
      if (!peerConnection) {
        throw new Error(`No peer connection exists for ${userId}`)
      }

      await peerConnection.setRemoteDescription(new RTCSessionDescription(sdp))
      const answer = await peerConnection.createAnswer()
      await peerConnection.setLocalDescription(answer)

      this.socket.emit("answer", {
        meetingId: this.meetingId,
        targetUserId: userId,
        sdp: answer,
      })

      console.log(`Sent answer to ${userId}`)
    } catch (error) {
      console.error(`Error handling offer from ${userId}:`, error)
      throw error
    }
  }

  async handleAnswer(userId: string, sdp: RTCSessionDescriptionInit) {
    try {
      const peerConnection = this.peerConnections[userId]?.connection
      if (!peerConnection) {
        throw new Error(`No peer connection exists for ${userId}`)
      }

      await peerConnection.setRemoteDescription(new RTCSessionDescription(sdp))
      console.log(`Set remote description for ${userId}`)
    } catch (error) {
      console.error(`Error handling answer from ${userId}:`, error)
      throw error
    }
  }

  async handleIceCandidate(userId: string, candidate: RTCIceCandidateInit) {
    try {
      const peerConnection = this.peerConnections[userId]?.connection
      if (!peerConnection) {
        throw new Error(`No peer connection exists for ${userId}`)
      }

      await peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
      console.log(`Added ICE candidate for ${userId}`)
    } catch (error) {
      console.error(`Error handling ICE candidate from ${userId}:`, error)
      throw error
    }
  }

  removePeerConnection(userId: string) {
    const peerConnection = this.peerConnections[userId]
    if (peerConnection) {
      if (peerConnection.dataChannel) {
        peerConnection.dataChannel.close()
      }
      peerConnection.connection.close()
      delete this.peerConnections[userId]
      console.log(`Removed peer connection with ${userId}`)
    }
  }

  sendDataChannelMessage(userId: string, message: any) {
    const peerConnection = this.peerConnections[userId]
    if (peerConnection && peerConnection.dataChannel) {
      peerConnection.dataChannel.send(JSON.stringify(message))
    }
  }

  broadcastDataChannelMessage(message: any) {
    Object.keys(this.peerConnections).forEach((userId) => {
      this.sendDataChannelMessage(userId, message)
    })
  }

  toggleAudio(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  toggleVideo(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  async startScreenShare() {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      })

      // Replace video track with screen share track
      if (this.localStream) {
        const videoTrack = this.localStream.getVideoTracks()[0]
        if (videoTrack) {
          const screenTrack = screenStream.getVideoTracks()[0]

          // Replace track in all peer connections
          Object.values(this.peerConnections).forEach(({ connection }) => {
            const senders = connection.getSenders()
            const sender = senders.find((s) => s.track && s.track.kind === "video")
            if (sender) {
              sender.replaceTrack(screenTrack)
            }
          })

          // Handle when screen sharing stops
          screenTrack.onended = () => {
            this.stopScreenShare()
          }

          return screenStream
        }
      }
    } catch (error) {
      console.error("Error starting screen share:", error)
      throw error
    }
  }

  async stopScreenShare() {
    try {
      // Get back to camera video
      if (this.localStream) {
        const videoTrack = this.localStream.getVideoTracks()[0]

        // Replace screen share track with camera track in all peer connections
        Object.values(this.peerConnections).forEach(({ connection }) => {
          const senders = connection.getSenders()
          const sender = senders.find((s) => s.track && s.track.kind === "video")
          if (sender && videoTrack) {
            sender.replaceTrack(videoTrack)
          }
        })
      }
    } catch (error) {
      console.error("Error stopping screen share:", error)
      throw error
    }
  }

  cleanup() {
    // Stop all tracks in local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        track.stop()
      })
      this.localStream = null
    }

    // Close all peer connections
    Object.keys(this.peerConnections).forEach((userId) => {
      this.removePeerConnection(userId)
    })

    // Remove socket listeners
    this.socket.off("user-joined")
    this.socket.off("offer")
    this.socket.off("answer")
    this.socket.off("ice-candidate")
    this.socket.off("user-left")

    console.log("WebRTC service cleaned up")
  }
}

const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const meetings = {};

app.prepare().then(() => {
    const server = createServer((req, res) => {
        handle(req, res);
    });

    const io = new Server(server, {
        path: "/api/socket",
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });

    io.on("connection", (socket) => {
        const { userId, userName } = socket.handshake.auth
        console.log(`User connected: ${userName} (${userId})`)
    
        // Join a meeting
        socket.on("join-meeting", async ({ meetingId }) => {
          socket.join(meetingId)
    
          // Initialize meeting if it doesn't exist
          if (!meetings[meetingId]) {
            meetings[meetingId] = {
              participants: {},
              messages: [],
            }
          }
    
          // Add participant to the meeting
          meetings[meetingId].participants[userId] = {
            userName,
            isMuted: false,
            isVideoOn: true,
            isHandRaised: false,
          }
    
          // Notify other participants that a new user has joined
          socket.to(meetingId).emit("user-joined", {
            userId,
            userName,
            isMuted: false,
            isVideoOn: true,
            isHandRaised: false,
          })
    
          // Send current participants to the new user
          socket.emit("meeting-participants", {
            participants: meetings[meetingId].participants,
          })
    
          // Send chat history to the new user
          socket.emit("chat-history", {
            messages: meetings[meetingId].messages,
          })
    
          console.log(`User ${userName} joined meeting ${meetingId}`)
    
          // Save meeting join event to database
          try {
            const { db } = await connectToDatabase()
            await db.collection("meetingEvents").insertOne({
              meetingId,
              userId,
              userName,
              eventType: "join",
              timestamp: new Date(),
            })
          } catch (error) {
            console.error("Error saving meeting join event:", error)
          }
        })
    
        // Leave a meeting
        socket.on("leave-meeting", async ({ meetingId }) => {
          socket.leave(meetingId)
    
          if (meetings[meetingId] && meetings[meetingId].participants[userId]) {
            // Remove participant from the meeting
            delete meetings[meetingId].participants[userId]
    
            // Notify other participants that a user has left
            socket.to(meetingId).emit("user-left", {
              userId,
              userName,
            })
    
            console.log(`User ${userName} left meeting ${meetingId}`)
    
            // Save meeting leave event to database
            try {
              const { db } = await connectToDatabase()
              await db.collection("meetingEvents").insertOne({
                meetingId,
                userId,
                userName,
                eventType: "leave",
                timestamp: new Date(),
              })
            } catch (error) {
              console.error("Error saving meeting leave event:", error)
            }
    
            // Clean up empty meetings
            if (Object.keys(meetings[meetingId].participants).length === 0) {
              delete meetings[meetingId]
              console.log(`Meeting ${meetingId} ended (no participants left)`)
            }
          }
        })
    
        // Handle chat messages
        socket.on("chat-message", async ({ meetingId, message, isPrivate, recipientId }) => {
          const messageObj = {
            id: Date.now().toString(),
            senderId: userId,
            senderName: userName,
            message,
            isPrivate,
            recipientId,
            timestamp: new Date(),
          }
    
          // Store message in meeting history (only public messages)
          if (!isPrivate && meetings[meetingId]) {
            meetings[meetingId].messages.push(messageObj)
          }
    
          // Send to appropriate recipients
          if (isPrivate && recipientId) {
            // Private message - send only to recipient
            socket.to(recipientId).emit("chat-message", messageObj)
          } else {
            // Public message - send to all participants in the meeting
            socket.to(meetingId).emit("chat-message", messageObj)
          }
    
          // Save message to database
          try {
            const { db } = await connectToDatabase()
            await db.collection("chatMessages").insertOne({
              meetingId,
              ...messageObj,
            })
          } catch (error) {
            console.error("Error saving chat message:", error)
          }
        })
    
        // Handle WebRTC signaling
        socket.on("offer", ({ meetingId, targetUserId, sdp }) => {
          socket.to(targetUserId).emit("offer", {
            userId,
            sdp,
          })
        })
    
        socket.on("answer", ({ meetingId, targetUserId, sdp }) => {
          socket.to(targetUserId).emit("answer", {
            userId,
            sdp,
          })
        })
    
        socket.on("ice-candidate", ({ meetingId, targetUserId, candidate }) => {
          socket.to(targetUserId).emit("ice-candidate", {
            userId,
            candidate,
          })
        })
    
        // Handle participant actions
        socket.on("raise-hand", ({ meetingId, isRaised }) => {
          if (meetings[meetingId] && meetings[meetingId].participants[userId]) {
            meetings[meetingId].participants[userId].isHandRaised = isRaised
    
            // Notify all participants in the meeting
            io.to(meetingId).emit("hand-raised", {
              userId,
              userName,
              isRaised,
            })
          }
        })
    
        socket.on("toggle-audio", ({ meetingId, isMuted }) => {
          if (meetings[meetingId] && meetings[meetingId].participants[userId]) {
            meetings[meetingId].participants[userId].isMuted = isMuted
    
            // Notify all participants in the meeting
            io.to(meetingId).emit("audio-toggled", {
              userId,
              isMuted,
            })
          }
        })
    
        socket.on("toggle-video", ({ meetingId, isVideoOn }) => {
          if (meetings[meetingId] && meetings[meetingId].participants[userId]) {
            meetings[meetingId].participants[userId].isVideoOn = isVideoOn
    
            // Notify all participants in the meeting
            io.to(meetingId).emit("video-toggled", {
              userId,
              isVideoOn,
            })
          }
        })
    
        // Handle disconnection
        socket.on("disconnect", async () => {
          console.log(`User disconnected: ${userName} (${userId})`)
    
          // Find all meetings the user is part of and remove them
          for (const meetingId in meetings) {
            if (meetings[meetingId].participants[userId]) {
              // Remove participant from the meeting
              delete meetings[meetingId].participants[userId]
    
              // Notify other participants that a user has left
              socket.to(meetingId).emit("user-left", {
                userId,
                userName,
              })
    
              console.log(`User ${userName} left meeting ${meetingId} due to disconnection`)
    
              // Save meeting leave event to database
              try {
                const { db } = await connectToDatabase()
                await db.collection("meetingEvents").insertOne({
                  meetingId,
                  userId,
                  userName,
                  eventType: "disconnect",
                  timestamp: new Date(),
                })
              } catch (error) {
                console.error("Error saving meeting disconnect event:", error)
              }
    
              // Clean up empty meetings
              if (Object.keys(meetings[meetingId].participants).length === 0) {
                delete meetings[meetingId]
                console.log(`Meeting ${meetingId} ended (no participants left)`)
              }
            }
          }
        })
      })

    server.listen(3000, (err) => {
        if (err) throw err;
        console.log("> Ready on http://localhost:3000");
    });
});
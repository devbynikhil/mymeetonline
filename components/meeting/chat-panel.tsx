"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Send } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Participant {
  id: string
  name: string
  isSelf: boolean
  isMuted: boolean
  isVideoOn: boolean
  isScreenSharing: boolean
  isHandRaised: boolean
}

interface Message {
  id: string
  sender: string
  text: string
  timestamp: Date
  isPrivate: boolean
  recipientId?: string
}

interface ChatPanelProps {
  messages: Message[]
  participants: Participant[]
  onSendMessage: (text: string, isPrivate: boolean, recipientId?: string) => void
  onClose: () => void
}

export function ChatPanel({ messages, participants, onSendMessage, onClose }: ChatPanelProps) {
  const [messageText, setMessageText] = useState("")
  const [recipient, setRecipient] = useState<string>("everyone")
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  // Focus input when chat panel opens
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const handleSendMessage = () => {
    if (messageText.trim()) {
      const isPrivate = recipient !== "everyone"
      onSendMessage(messageText, isPrivate, isPrivate ? recipient : undefined)
      setMessageText("")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="w-full md:w-80 lg:w-96 border-l flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Chat</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
          <span className="sr-only">Close chat</span>
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">No messages yet. Start the conversation!</div>
          ) : (
            messages.map((message) => {
              const isFromMe = message.sender === "You"
              return (
                <div key={message.id} className={`flex ${isFromMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      isFromMe ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    {!isFromMe && (
                      <div className="flex items-center mb-1">
                        <Avatar className="h-5 w-5 mr-2">
                          <AvatarFallback className="text-xs">{message.sender.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium">{message.sender}</span>
                      </div>
                    )}
                    <div className="text-sm break-words">{message.text}</div>
                    <div
                      className={`text-xs mt-1 ${isFromMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {message.isPrivate && " • Private"}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-sm text-muted-foreground">To:</span>
          <Select value={recipient} onValueChange={setRecipient}>
            <SelectTrigger className="h-8">
              <SelectValue placeholder="Everyone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="everyone">Everyone</SelectItem>
              {participants
                .filter((p) => !p.isSelf)
                .map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
          <Input
            ref={inputRef}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button size="icon" onClick={handleSendMessage} disabled={!messageText.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

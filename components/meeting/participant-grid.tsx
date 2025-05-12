"use client"

import type React from "react"

import { useEffect, useRef } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MicOff, Hand } from "lucide-react"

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

interface ParticipantGridProps {
  participants: Participant[]
  localVideoRef: React.RefObject<HTMLVideoElement>
  isVideoOn: boolean
}

export function ParticipantGrid({ participants, localVideoRef, isVideoOn }: ParticipantGridProps) {
  // Determine grid layout based on number of participants
  const gridClassName = () => {
    const count = participants.length
    if (count === 1) return "grid-cols-1"
    if (count === 2) return "grid-cols-1 md:grid-cols-2"
    if (count <= 4) return "grid-cols-2"
    if (count <= 6) return "grid-cols-2 md:grid-cols-3"
    if (count <= 9) return "grid-cols-3"
    return "grid-cols-3 md:grid-cols-4"
  }

  return (
    <div className={`grid ${gridClassName()} gap-4 h-full w-full max-h-full overflow-auto p-2`}>
      {participants.map((participant) => (
        <ParticipantTile
          key={participant.id}
          participant={participant}
          localVideoRef={participant.isSelf ? localVideoRef : null}
          isVideoOn={isVideoOn}
        />
      ))}
    </div>
  )
}

interface ParticipantTileProps {
  participant: Participant
  localVideoRef: React.RefObject<HTMLVideoElement> | null
  isVideoOn: boolean
}

function ParticipantTile({ participant, localVideoRef, isVideoOn }: ParticipantTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Set up remote stream
  useEffect(() => {
    if (!participant.isSelf && videoRef.current && participant.stream) {
      videoRef.current.srcObject = participant.stream
    }
  }, [participant.isSelf, participant.stream])

  return (
    <div className="relative flex items-center justify-center bg-muted rounded-lg overflow-hidden aspect-video">
      {(participant.isSelf ? isVideoOn : participant.isVideoOn) ? (
        <video
          ref={participant.isSelf ? localVideoRef : videoRef}
          autoPlay
          playsInline
          muted={participant.isSelf || participant.isMuted}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex items-center justify-center h-full w-full bg-muted">
          <Avatar className="h-20 w-20">
            <AvatarImage src="/placeholder.svg" alt={participant.name} />
            <AvatarFallback className="text-3xl">{participant.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-sm font-medium">
            {participant.name} {participant.isSelf && "(You)"}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          {participant.isMuted && <MicOff className="h-4 w-4" />}
          {participant.isHandRaised && <Hand className="h-4 w-4" />}
        </div>
      </div>
    </div>
  )
}

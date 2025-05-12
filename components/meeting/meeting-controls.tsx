"use client"

import { Button } from "@/components/ui/button"
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  ScreenShareIcon as StopScreenShare,
  MessageSquare,
  PhoneOff,
  Hand,
  RepeatIcon as Record,
  SquareIcon as SquareStop,
} from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface MeetingControlsProps {
  isMuted: boolean
  isVideoOn: boolean
  isScreenSharing: boolean
  isRecording: boolean
  isHandRaised: boolean
  isChatOpen: boolean
  onMuteToggle: () => void
  onVideoToggle: () => void
  onScreenShareToggle: () => void
  onRecordingToggle: () => void
  onHandRaiseToggle: () => void
  onChatToggle: () => void
  onLeaveMeeting: () => void
}

export function MeetingControls({
  isMuted,
  isVideoOn,
  isScreenSharing,
  isRecording,
  isHandRaised,
  isChatOpen,
  onMuteToggle,
  onVideoToggle,
  onScreenShareToggle,
  onRecordingToggle,
  onHandRaiseToggle,
  onChatToggle,
  onLeaveMeeting,
}: MeetingControlsProps) {
  return (
    <div className="flex items-center justify-center p-4 border-t bg-muted/30">
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isMuted ? "outline" : "secondary"}
                size="icon"
                onClick={onMuteToggle}
                className="h-10 w-10 rounded-full"
              >
                {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                <span className="sr-only">{isMuted ? "Unmute" : "Mute"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isMuted ? "Unmute" : "Mute"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isVideoOn ? "secondary" : "outline"}
                size="icon"
                onClick={onVideoToggle}
                className="h-10 w-10 rounded-full"
              >
                {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                <span className="sr-only">{isVideoOn ? "Turn off camera" : "Turn on camera"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isVideoOn ? "Turn off camera" : "Turn on camera"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isScreenSharing ? "secondary" : "outline"}
                size="icon"
                onClick={onScreenShareToggle}
                className="h-10 w-10 rounded-full"
              >
                {isScreenSharing ? <StopScreenShare className="h-5 w-5" /> : <ScreenShare className="h-5 w-5" />}
                <span className="sr-only">{isScreenSharing ? "Stop sharing" : "Share screen"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isScreenSharing ? "Stop sharing" : "Share screen"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isRecording ? "secondary" : "outline"}
                size="icon"
                onClick={onRecordingToggle}
                className="h-10 w-10 rounded-full"
              >
                {isRecording ? <SquareStop className="h-5 w-5" /> : <Record className="h-5 w-5" />}
                <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isRecording ? "Stop recording" : "Start recording"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isHandRaised ? "secondary" : "outline"}
                size="icon"
                onClick={onHandRaiseToggle}
                className="h-10 w-10 rounded-full"
              >
                <Hand className="h-5 w-5" />
                <span className="sr-only">{isHandRaised ? "Lower hand" : "Raise hand"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isHandRaised ? "Lower hand" : "Raise hand"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isChatOpen ? "secondary" : "outline"}
                size="icon"
                onClick={onChatToggle}
                className="h-10 w-10 rounded-full"
              >
                <MessageSquare className="h-5 w-5" />
                <span className="sr-only">{isChatOpen ? "Close chat" : "Open chat"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">{isChatOpen ? "Close chat" : "Open chat"}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="destructive" size="icon" onClick={onLeaveMeeting} className="h-10 w-10 rounded-full">
                <PhoneOff className="h-5 w-5" />
                <span className="sr-only">Leave meeting</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">Leave meeting</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}

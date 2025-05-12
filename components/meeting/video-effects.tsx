"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  applyBackgroundBlur,
  stopBackgroundBlur,
  applyBeautyFilter,
  stopBeautyFilter,
  initializeBodyPix,
} from "@/lib/video-effects"

interface VideoEffectsProps {
  videoRef: React.RefObject<HTMLVideoElement>
  onClose: () => void
}

export function VideoEffects({ videoRef, onClose }: VideoEffectsProps) {
  const [isBackgroundBlurEnabled, setIsBackgroundBlurEnabled] = useState(false)
  const [isBeautyFilterEnabled, setIsBeautyFilterEnabled] = useState(false)
  const [blurIntensity, setBlurIntensity] = useState(15)
  const [beautyIntensity, setBeautyIntensity] = useState(0.3)
  const [isLoading, setIsLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Initialize TensorFlow.js and BodyPix model
  useEffect(() => {
    const loadModels = async () => {
      setIsLoading(true)
      try {
        await initializeBodyPix()
      } catch (error) {
        console.error("Error loading BodyPix model:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadModels()

    return () => {
      stopBackgroundBlur()
      stopBeautyFilter()
    }
  }, [])

  // Apply background blur effect
  useEffect(() => {
    if (isBackgroundBlurEnabled && videoRef.current && canvasRef.current) {
      applyBackgroundBlur(videoRef.current, canvasRef.current, blurIntensity)
    } else {
      stopBackgroundBlur()
    }

    return () => {
      stopBackgroundBlur()
    }
  }, [isBackgroundBlurEnabled, blurIntensity, videoRef])

  // Apply beauty filter effect
  useEffect(() => {
    if (isBeautyFilterEnabled && videoRef.current && canvasRef.current) {
      applyBeautyFilter(videoRef.current, canvasRef.current, beautyIntensity)
    } else {
      stopBeautyFilter()
    }

    return () => {
      stopBeautyFilter()
    }
  }, [isBeautyFilterEnabled, beautyIntensity, videoRef])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Video Effects</CardTitle>
        <CardDescription>Enhance your video with these effects</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="background-blur" className="text-base">
                Background Blur
              </Label>
              <p className="text-sm text-muted-foreground">Blur your background for privacy</p>
            </div>
            <Switch
              id="background-blur"
              checked={isBackgroundBlurEnabled}
              onCheckedChange={setIsBackgroundBlurEnabled}
              disabled={isLoading}
            />
          </div>

          {isBackgroundBlurEnabled && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="blur-intensity">Blur Intensity</Label>
                <span className="text-sm text-muted-foreground">{blurIntensity}</span>
              </div>
              <Slider
                id="blur-intensity"
                min={5}
                max={30}
                step={1}
                value={[blurIntensity]}
                onValueChange={(value) => setBlurIntensity(value[0])}
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="beauty-filter" className="text-base">
                Beauty Filter
              </Label>
              <p className="text-sm text-muted-foreground">Enhance your appearance</p>
            </div>
            <Switch id="beauty-filter" checked={isBeautyFilterEnabled} onCheckedChange={setIsBeautyFilterEnabled} />
          </div>

          {isBeautyFilterEnabled && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="beauty-intensity">Filter Intensity</Label>
                <span className="text-sm text-muted-foreground">{beautyIntensity.toFixed(1)}</span>
              </div>
              <Slider
                id="beauty-intensity"
                min={0.1}
                max={1.0}
                step={0.1}
                value={[beautyIntensity]}
                onValueChange={(value) => setBeautyIntensity(value[0])}
              />
            </div>
          )}
        </div>

        <div className="pt-4 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </CardContent>

      {/* Hidden canvas for processing video effects */}
      <canvas ref={canvasRef} className="hidden" />
    </Card>
  )
}

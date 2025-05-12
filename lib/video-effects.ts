import * as tf from "@tensorflow/tfjs"
import * as bodyPix from "@tensorflow-models/body-pix"

let bodyPixModel: bodyPix.BodyPix | null = null
let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let requestAnimationId: number | null = null

export async function initializeBodyPix() {
  if (!bodyPixModel) {
    // Load the BodyPix model
    await tf.ready()
    bodyPixModel = await bodyPix.load({
      architecture: "MobileNetV1",
      outputStride: 16,
      multiplier: 0.75,
      quantBytes: 2,
    })
    console.log("BodyPix model loaded")
  }
  return bodyPixModel
}

export async function applyBackgroundBlur(
  inputVideoElement: HTMLVideoElement,
  outputCanvasElement: HTMLCanvasElement,
  blurAmount = 15,
) {
  // Initialize canvas if not already done
  if (!canvas) {
    canvas = outputCanvasElement
    ctx = canvas.getContext("2d")
  }

  // Make sure the model is loaded
  const model = await initializeBodyPix()

  // Stop any existing animation loop
  if (requestAnimationId) {
    cancelAnimationFrame(requestAnimationId)
    requestAnimationId = null
  }

  // Set canvas dimensions to match video
  canvas.width = inputVideoElement.videoWidth
  canvas.height = inputVideoElement.videoHeight

  // Function to process each frame
  const processFrame = async () => {
    if (!model || !ctx || !canvas) return

    // Get segmentation data
    const segmentation = await model.segmentPerson(inputVideoElement)

    // Draw the blurred background
    bodyPix.drawBokehEffect(
      canvas,
      inputVideoElement,
      segmentation,
      blurAmount,
      7, // Edge blur amount
    )

    // Continue the loop
    requestAnimationId = requestAnimationFrame(processFrame)
  }

  // Start the processing loop
  processFrame()
}

export function stopBackgroundBlur() {
  if (requestAnimationId) {
    cancelAnimationFrame(requestAnimationId)
    requestAnimationId = null
  }
}

export async function applyBeautyFilter(
  inputVideoElement: HTMLVideoElement,
  outputCanvasElement: HTMLCanvasElement,
  intensity = 0.3,
) {
  // Initialize canvas if not already done
  if (!canvas) {
    canvas = outputCanvasElement
    ctx = canvas.getContext("2d")
  }

  // Stop any existing animation loop
  if (requestAnimationId) {
    cancelAnimationFrame(requestAnimationId)
    requestAnimationId = null
  }

  // Set canvas dimensions to match video
  canvas.width = inputVideoElement.videoWidth
  canvas.height = inputVideoElement.videoHeight

  // Function to process each frame
  const processFrame = () => {
    if (!ctx || !canvas) return

    // Draw the original frame
    ctx.drawImage(inputVideoElement, 0, 0, canvas.width, canvas.height)

    // Apply a simple beauty filter (blur + contrast)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data

    // Simple smoothing effect
    for (let i = 0; i < data.length; i += 4) {
      // Increase brightness slightly
      data[i] = Math.min(255, data[i] * (1 + 0.1 * intensity)) // R
      data[i + 1] = Math.min(255, data[i + 1] * (1 + 0.1 * intensity)) // G
      data[i + 2] = Math.min(255, data[i + 2] * (1 + 0.1 * intensity)) // B
    }

    ctx.putImageData(imageData, 0, 0)

    // Apply a slight blur for skin smoothing
    ctx.filter = `blur(${intensity * 2}px)`
    ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height)
    ctx.filter = "none"

    // Continue the loop
    requestAnimationId = requestAnimationFrame(processFrame)
  }

  // Start the processing loop
  processFrame()
}

export function stopBeautyFilter() {
  if (requestAnimationId) {
    cancelAnimationFrame(requestAnimationId)
    requestAnimationId = null
  }
}

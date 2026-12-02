function drawEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  distance: number,
  offset: number,
  element: "left" | "right",
  openness: number,
): void {
  ctx.beginPath()
  const radiusX = radius
  const radiusY = Math.max(1, radius * openness)
  if (element === "left") {
    ctx.ellipse(x - distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2)
  } else {
    ctx.ellipse(x + distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2)
  }
  ctx.fillStyle = "#232b2a"
  ctx.fill()
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  offsetY: number,
  curve: number,
  width: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x - width / 2, y + offsetY)
  ctx.quadraticCurveTo(x, y + offsetY + curve, x + width / 2, y + offsetY)
  ctx.strokeStyle = "#232b2a"
  ctx.lineWidth = 4
  ctx.lineCap = "round"
  ctx.stroke()
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  openness: number,
): void {
  const eyeRadius = 16
  const eyeDistance = 55
  const eyeOffset = -25

  const mouthWidth = 40
  const mouthOffsetY = 20
  const mouthCurve = 18

  drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "left", openness)
  drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "right", openness)
  drawMouth(ctx, centerX, centerY, mouthOffsetY, mouthCurve, mouthWidth)
}

function calculateOpenness(elapsed: number): number {
  const blinkInterval = 4000
  const blinkDuration = 200

  const phase = elapsed % blinkInterval
  const blinkStart = blinkInterval - blinkDuration

  if (phase < blinkStart) {
    return 1
  }
  const progress = (phase - blinkStart) / blinkDuration

  return 1 - Math.sin(progress * Math.PI)
}

export function drawIdleFace(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  elapsed: number,
): void {
  const openness = calculateOpenness(elapsed)
  drawFace(ctx, centerX, centerY, openness)
}

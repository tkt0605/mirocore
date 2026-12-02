export function drawEyes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    distance: number,
    offset: number,
    element: "left" | "right",
    openness: number
): void{
    ctx.beginPath()
    const radiusX = radius
    const radiusY = Math.max(1, radius * openness)
    if (element === "left"){
        ctx.ellipse(
            x - distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2
        )
    }else{
        ctx.ellipse(
            x + distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2
        )
    }
    ctx.fillStyle = "#232b2a"
    ctx.fill()
}
export function drawMouth(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    offsetY: number,
    curve: number,
    width: number
): void{
    ctx.beginPath()
    ctx.moveTo(
        x - width / 2, y + offsetY
    )
    ctx.quadraticCurveTo(
        x, y + offsetY + curve, x + width / 2, y + offsetY
    )
    ctx.strokeStyle = "#232b2a"
    ctx.lineWidth = 4
    ctx.lineCap = "round"
    ctx.stroke()
}
export function drawListenWave(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    hight: number,
    curve: number,
    element: "left" | "right",
    opacity: number = 1
): void{
    const direction = element === "left" ? 1 : -1
    const halfHight = hight / 2
    
    ctx.save()
    ctx.beginPath()

    ctx.moveTo(
        x, y - halfHight
    )
    ctx.bezierCurveTo(
        x + curve * direction,
        y - halfHight * 0.36,
        x + curve * direction,
        y + halfHight * 0.36,
        x,
        y + halfHight
    )

    ctx.strokeStyle = "#232b2a"
    ctx.lineWidth = 5
    ctx.lineCap = "round"
    ctx.globalAlpha = opacity
    ctx.stroke()
    ctx.restore()
}
export function drawMoveMouth(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    offsetY: number,
    curve: number,
    width: number,
    openness: number
): void{
    const mouthY = y + offsetY
    const halfWidth = width / 2
    const opening = 16 * Math.max(0, Math.min(1, openness))

    ctx.save()
    ctx.beginPath()

    ctx.moveTo(x - halfWidth, mouthY)

    ctx.quadraticCurveTo(
        x,
        mouthY + curve - opening,
        x + halfWidth,
        mouthY
    )

    ctx.quadraticCurveTo(
        x,
        mouthY + curve + opening,
        x - halfWidth,
        mouthY
    )

    ctx.closePath()

    ctx.fillStyle = "#232b2a"
    ctx.strokeStyle = "#232b2a"
    ctx.lineWidth = 4
    ctx.lineJoin = "round"
    ctx.fill()
    ctx.stroke()
    ctx.restore()
}

export function drawFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    openness: number,
    eyeRadius: number,
    eyeDistance: number,
    eyeOffset: number,
    mouthWidth: number,
    mouthOffsetY: number,
    mouthCurve: number
): void{
    drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "left", openness)
    drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "right", openness)
    drawMouth(ctx, centerX, centerY, mouthOffsetY, mouthCurve, mouthWidth)
}

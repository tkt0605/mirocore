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

function drawCrossCanvas(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number
): void{
    ctx.moveTo(cx - r, cy - r)
    ctx.lineTo(cx + r, cy + r)
    ctx.moveTo(cx - r, cy + r)
    ctx.lineTo(cx + r, cy - r)
}

// バツ印の目を描写
export function drawCrossEyes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    distance: number,
    offset: number,
    element: "left" | "right",
    scale: number
): void{
    ctx.save()
    ctx.beginPath()
    const cx = element === "left" ? x - distance : x + distance
    const cy = y + offset
    const r = radius * scale
    drawCrossCanvas(ctx, cx, cy, r)
    ctx.strokeStyle = "#232b2a"
    ctx.lineWidth = 4
    ctx.lineCap = "round"
    ctx.stroke()
    ctx.restore()
}
// エラー用の口を描写
export function drawErrorMouth(
    ctx: CanvasRenderingContext2D,
    x:number,
    y: number,
    offsetY: number,
    width: number,
    amplitude: number,
    waveLength: number,
    phase: number
): void{
    if(!Number.isFinite(waveLength) || waveLength <= 0){
        return
    }
    ctx.save()
    ctx.beginPath()
    const mouthY = y + offsetY
    const halfWidth = width / 2
    const startX = x - halfWidth
    const endX = x + halfWidth

    for (let i = startX; i <= endX; i += 1){
        const positionX = i - startX
        const theta = (positionX / waveLength) * Math.PI * 2 - phase
        const wave = (2 / Math.PI) * Math.asin(Math.sin(theta))
        const positionY = mouthY + amplitude * wave
        if (i === startX){
            ctx.moveTo(i, positionY)
        }else{
            ctx.lineTo(i, positionY)
        }
    }
    ctx.strokeStyle = "#232b2a"
    ctx.lineWidth = 4
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.stroke()
    ctx.restore()
}
// エラー時の顔パーツを組み合わせた顔を描写
export function drawErrorFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    eyeRadius: number,
    eyeDistance: number,
    eyeOffset: number,
    mouthWidth: number,
    mouthOffsetY: number,
    scale: number,
    amplitude: number,
    waveLength: number,
    phase: number
){
    drawCrossEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "left", scale)
    drawCrossEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "right", scale)
    drawErrorMouth(ctx, centerX, centerY, mouthOffsetY, mouthWidth, amplitude, waveLength, phase)
}
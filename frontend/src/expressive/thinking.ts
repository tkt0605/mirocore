import { drawEyes, drawMouth } from "./face";

function calculateOpenness(elapsed: number): number{
    const blinkInterval = 4000
    const blinkDuration = 200

    const phase = elapsed % blinkInterval
    const blinkStart = blinkInterval - blinkDuration

    if( phase < blinkStart ){
        return 1
    }

    const progress = (phase - blinkStart) / blinkDuration

    return 1 - Math.sin(progress * Math.PI)
}

function calculateEyeShift(elapsed: number): number{
    const shiftInterval = 1200
    const maxShift = 12
    
    const phase = (elapsed % shiftInterval) / shiftInterval
    const angle = phase * Math.PI * 2

    return maxShift * Math.sin(angle)
}

export function drawThinkingFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    elapsed: number
): void{
    const openness = calculateOpenness(elapsed)
    const eyeShift = calculateEyeShift(elapsed)
    
    console.log("Thinking:", openness, eyeShift)

    // drawFace(ctx, centerX, centerY, openness, 16, 55, -25, 40, 20, 18)
    drawEyes(ctx, centerX + eyeShift, centerY, 16, 55, -25, "left", openness)
    drawEyes(ctx, centerX + eyeShift, centerY, 16, 55, -25, "right", openness)
    drawMouth(ctx, centerX, centerY, 20, 0, 40)
}
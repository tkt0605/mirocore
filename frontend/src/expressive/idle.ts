import { drawFace } from "./face";

function calculateOpenness(elapsed:  number): number{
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
    elapsed: number
): void{
    const openness = calculateOpenness(elapsed)
    drawFace(ctx, centerX, centerY, openness, 16, 55, -25, 40, 20, 18)
}


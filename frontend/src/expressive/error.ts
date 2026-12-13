import { 
    drawCrossEyes,
    drawErrorMouth,
} from "./face";

function calculateEyeScale(
    elapsed: number
):{ leftScale: number, rightScale: number }{
    const Period = 1500
    const AngularVelocity = 2 * Math.PI / Period
    const theta = AngularVelocity * elapsed

    const leftScale = 1 + 0.2 * Math.sin(theta)
    const rightScale = 1 - 0.2 * Math.sin(theta)

    return {
        leftScale,
        rightScale
    }
}
function calculateMouthPhase(
    elapsed: number
): number{
    const Period = 1300
    const AngularVelocity = 2 * Math.PI / Period
    const theta = AngularVelocity * elapsed

    return theta
}

export function drawErrorFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    elapsed: number
): void{
    const {
        leftScale,
        rightScale
    } = calculateEyeScale(elapsed)
    const phase = calculateMouthPhase(elapsed)

    drawCrossEyes(
        ctx,
        centerX,
        centerY,
        16,
        55,
        -25,
        "left",
        leftScale
    )
    drawCrossEyes(
        ctx,
        centerX,
        centerY,
        16,
        55,
        -25,
        "right",
        rightScale
    )
    drawErrorMouth(
        ctx, 
        centerX, 
        centerY, 
        20, 
        100, 
        5, 
        16,
        phase
    )
}

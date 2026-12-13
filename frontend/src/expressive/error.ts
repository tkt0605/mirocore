import { 
    drawErrorFace,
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

){
}

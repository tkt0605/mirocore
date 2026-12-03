import { drawFace, drawListenWave } from "./face";

function drawWaves(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    elapsed: number
): void{
    const waveDistance = 100
    const waveHeight = 68
    const waveCurve = 11
    const waveSpacing = 16
    for (let i = 0; i < 3; i++) {

        const scale = 1 - i * 0.27
        const pulse = calculateWavePulse(elapsed, i)
        const opacity = 0.25 + pulse * 0.75
        const heightScale = 1 + 0.09 * scale
        const distance = waveDistance + i * waveSpacing

        drawListenWave(
            ctx,
            centerX - distance,
            centerY - 25,
            waveHeight * heightScale * scale,
            waveCurve * scale,
            "left",
            opacity
        )
        drawListenWave(
            ctx,
            centerX + distance,
            centerY - 25,
            waveHeight * heightScale * scale,
            waveCurve * scale,
            "right",
            opacity
        )
    }

}

function calculateOpenness(elapsed: number): number{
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

function calculateWavePulse(
    elapsed: number,
    index: number
): number{
    const pulseInterval = 2400

    const phase = (elapsed % pulseInterval) / pulseInterval
    const phaseOffset = index * (Math.PI * 2 / 3)
    const angle = phase * Math.PI * 2 + phaseOffset

    return (1 + Math.cos(angle)) / 2
}

export function drawListeningFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    elapsed: number
): void{
    const openness = calculateOpenness(elapsed)
    drawFace(ctx, centerX, centerY, openness, 16, 55, -25, 40, 20, 18)
    drawWaves(ctx, centerX, centerY, elapsed)
}
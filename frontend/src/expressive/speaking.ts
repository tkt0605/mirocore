import { drawEyes, drawMouth, drawMoveMouth } from "./face";

// 目の開閉を計算する関数
function calculateOpenness(elapsed: number):  number{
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

    // 口の動きを計算する関数
function calculateMouthShift(elapsed: number): number{
    const moveInterval = 1200
    const maxMove = 12

    const phase = elapsed % moveInterval
    const progress = phase / moveInterval
    const angle = progress * Math.PI * 2
    
    return maxMove * Math.sin(angle)
}

// 話す顔を描画する関数
export function drawSpeakingFace(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    elapsed: number
){
    const openness = calculateOpenness(elapsed)
    const mouthShift = calculateMouthShift(elapsed)

    console.log("Speaking:", openness, mouthShift)

    drawEyes(ctx, centerX, centerY, 16, 55, -25, "left", openness)
    drawEyes(ctx, centerX, centerY, 16, 55, -25, "right", openness)
    drawMoveMouth(ctx, centerX, centerY, 20, 0, 40, openness)

}
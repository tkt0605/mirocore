import { drawEyes, drawMoveMouth } from "./face";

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
    const shiftInterval = 400

    const phase = (elapsed % shiftInterval) / shiftInterval
    const angle = phase * Math.PI * 2

    return (1 - Math.cos(angle)) / 2

    // const mouthInterval = 800
    // const mouthDuration = 400

    // const phase = elapsed % mouthInterval
    // if(phase >= mouthDuration) {
    //     return 0
    // }

    // const progress = (phase) / mouthDuration
    // const angle = progress * Math.PI * 2

    // return (1 - Math.cos(angle)) / 2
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


    drawEyes(ctx, centerX, centerY, 16, 55, -25, "left", openness)
    drawEyes(ctx, centerX, centerY, 16, 55, -25, "right", openness)
    drawMoveMouth(ctx, centerX, centerY, 20, 18, 40, mouthShift)
}
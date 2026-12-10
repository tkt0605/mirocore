<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { drawIdleFace } from "../../expressive/idle";
import { drawListeningFace } from "../../expressive/listening";
import { drawThinkingFace } from "../../expressive/thinking";
import { drawSpeakingFace } from "../../expressive/speaking";
import type { BotStatus } from '../../expressive/types';

const BASE_WIDTH = 320;
const BASE_HEIGHT = 140;
const expressiveCanvas = ref<HTMLCanvasElement | null>(null);
type FaceAnimation = (
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  elapsed: number,
) => void;
const DISPATCH_TABLE_FACE_ANIMATION: Record<BotStatus, FaceAnimation> = {
  idle: drawIdleFace,
  listening: drawListeningFace,
  thinking: drawThinkingFace,
  speaking: drawSpeakingFace,
  error: () => {}
}
 
let animationFrameId: number | null = null;
let startTime: number | null = null;
let previousStatus: BotStatus | null = null;
let ctx: CanvasRenderingContext2D | null = null;

const props = withDefaults(
  defineProps<{
    faceSize?: number,
    botStatus?: BotStatus
  }>(),
  {
    faceSize: 200,
    botStatus: "idle"
  }
)

function applyCanvasSize(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  faceSize: number,
): void {
  const dpr = window.devicePixelRatio || 1
  const scale = faceSize / 200
  const width = BASE_WIDTH * scale
  const height = BASE_HEIGHT * scale

  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  context.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)
}

// コンポーネントがマウントされた時に実行
onMounted(() => {
  const canvas =  expressiveCanvas.value
  if (!canvas) return

  const context =canvas.getContext('2d')
  if(context === null) return

  ctx = context
  const centerX = BASE_WIDTH / 2
  const centerY = BASE_HEIGHT / 2

  applyCanvasSize(canvas, ctx, props.faceSize)

  animationFrameId = requestAnimationFrame((timestamp) => {
    MirocFaceAnimation(timestamp, context, centerX, centerY, BASE_WIDTH, BASE_HEIGHT)
  })
})

// フェイスサイズが変更された場合、キャンバスのサイズを変更する
watch(
  // 監視対象
  () => props.faceSize,
  // 監視対象が変更された時に実行
  () => {
    const canvas = expressiveCanvas.value
    if(!canvas || ctx === null) return
    applyCanvasSize(canvas, ctx, props.faceSize)
  }
)

function MirocFaceAnimation(
  timestamp: number,
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
): void{

  const currentStatus = props.botStatus
  if(startTime === null || previousStatus !== currentStatus){
    startTime = timestamp
    previousStatus = currentStatus
  }
  const elapsed = timestamp - startTime

  ctx.clearRect(0, 0, width, height)
  
  // if(currentStatus === "idle"){
  //   drawIdleFace(ctx, centerX, centerY, elapsed)
  // }else if(currentStatus === "listening"){
  //   drawListeningFace(ctx, centerX, centerY, elapsed)
  //   drawThinkingFace(ctx, centerX, centerY, elapsed)
  // }else if(currentStatus === "thinking"){
  // }else if (currentStatus === "speaking") {
  //   drawSpeakingFace(ctx, centerX, centerY, elapsed)
  // }
          
          
  // ディスパッチテーブルの学習・実装の検討
  const faceAnimation = DISPATCH_TABLE_FACE_ANIMATION[currentStatus]
  faceAnimation?.(ctx, centerX, centerY, elapsed)
  animationFrameId = requestAnimationFrame((timestamp) =>{
    MirocFaceAnimation(timestamp, ctx, centerX, centerY, width, height)
  })
}
onUnmounted(() => {
  if(animationFrameId !== null){
    cancelAnimationFrame(animationFrameId)
  }
})

</script>

<template>
    <div class="expressive">
        <canvas
          id="expressive-canvas"
          ref="expressiveCanvas"
        >
        </canvas>
    </div>
</template>

<style scoped>
.expressive {
  width: fit-content;
  max-width: 100%;
  display: flex;
  justify-content: center;
}

#expressive-canvas {
  display: block;
  max-width: 100%;
}
</style>
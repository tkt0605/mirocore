<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { drawIdleFace } from "../../expressive/idle";
import { drawListeningFace } from "../../expressive/listening";
import { drawThinkingFace } from "../../expressive/thinking";
import { drawSpeakingFace } from "../../expressive/speaking";

const expressiveCanvas = ref<HTMLCanvasElement | null>(null);
let animationFrameId: number | null = null;
let startTime: number | null = null;
type BotStatus = "idle" | "speaking" | "thinking" | "listening" | "error"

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
const emit = defineEmits<{
  (e: "bot-status-animation", status: BotStatus): void
}>()


onMounted(() => {
  const canvas =  expressiveCanvas.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1

  const baseWidth = 320
  const baseHeight = 140

  const scale = props.faceSize / 200

  // const width = props.faceSize
  // const height = width / 2
  
  const width = baseWidth * scale
  const height = baseHeight * scale

  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`


  const centerX = baseWidth / 2
  const centerY = baseHeight / 2

  const ctx =canvas.getContext('2d')
  if(!ctx) return

  // ctx.scale(dpr, dpr)
  ctx.setTransform(dpr*scale, 0, 0, dpr*scale, 0, 0)

  // drawFace(ctx, centerX, centerY, 1)
  animationFrameId = requestAnimationFrame((timestamp) => {
    MirocFaceAnimation(timestamp, ctx, centerX, centerY, baseWidth, baseHeight)
  })
})

function MirocFaceAnimation(
  timestamp: number,
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
): void{

  const currentStatus = props.botStatus
  if(startTime === null){
    startTime = timestamp
  }
  const elapsed = timestamp - startTime
  ctx.clearRect(0, 0, width, height)
  if(currentStatus === "idle"){
    drawIdleFace(ctx, centerX, centerY, elapsed)
  }else if(currentStatus === "listening"){
    drawListeningFace(ctx, centerX, centerY, elapsed)
  }else if(currentStatus === "thinking"){
    drawThinkingFace(ctx, centerX, centerY, elapsed)
  }else if (currentStatus === "speaking") {
    drawSpeakingFace(ctx, centerX, centerY, elapsed)
  }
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
    <div>
      <p>{{ botStatus }}</p>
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
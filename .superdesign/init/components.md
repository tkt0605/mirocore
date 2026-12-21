# Vue 3 / TypeScript components
Custom scoped CSS; no component library. PromptBar emits submit-prompt, ModeSlecter emits submit-mode; Expressive accepts faceSize and draws a blinking face.
## frontend/src/components/Mirocore/PromptBar.vue
```vue
<script setup lang="ts">
import { ref } from 'vue'
const Prompttext = ref('')

const emit = defineEmits<{
    (e: "submit-prompt", text: string): void
}>()

const SubmitPrompt = (): void => {
    const text = Prompttext.value
    if (text === ""){
        return
    }
    emit("submit-prompt", text)
}

</script>

<template>
    <!-- <div class="prompt-bar"> -->
        <form class="prompt-bar" @submit.prevent="SubmitPrompt">
            <input type="text" placeholder="プロンプトを入力してください" v-model="Prompttext" />
            <button type="button" aria-label="送信">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                    <path d="M15.854 5.146a.5.5 0 0 1 0 .708L13.707 8l2.147 2.146a.5.5 0 0 1-.708.708L13 8.707l-2.146 2.147a.5.5 0 0 1-.708-.708L12.293 8 10.146 5.854a.5.5 0 1 1 .708-.708L13 7.293l2.146-2.147a.5.5 0 0 1 .708 0z"/>
                </svg>
            </button>
        </form>
    <!-- </div> -->
</template>

<style scoped>
/* .prompt-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    box-sizing: border-box;
    width: 100%;
    max-width: 512px;
    padding: 8px 12px;
    background: #f0f0f0;
    border: 1px solid #ccc;
} */
.prompt-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  max-width: 512px;
  margin-inline: auto;
  padding: 8px 12px;
  background: #f0f0f0;
  border: 1px solid #ccc;
}

.prompt-bar input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  font: inherit;
}

.prompt-bar button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  background: transparent;
}
</style>
```

## frontend/src/components/Mirocore/ModeSlecter.vue
```vue
<script setup lang="ts">
import { ref } from 'vue';
const modes = [
    { id: "memory_get", text: "引き出す" },
    { id: "memory_search", text: "読み出す" },
    { id: "memory_write", text: "書き込む" },
    { id: "memory_delete", text: "消去する" },
]
const selectedMode = ref<(typeof modes)[number]['id']>('memory_get')

const emit = defineEmits<{
    (e: "submit-mode", mode: (typeof modes)[number]['id']): void
}>()

const SubmitMode = (mode: (typeof modes)[number]['id']): void => {
    selectedMode.value = mode
    emit('submit-mode', mode)
}
</script>

<template>
        <div class="mode-select-belt">
            <ul>
                <li v-for="mode in modes" :key="mode.id">
                    <button
                        type="button"
                        :aria-pressed="selectedMode === mode.id"
                        @click="SubmitMode(mode.id)"
                    >
                        {{ mode.text }}
                    </button>
                </li>
            </ul>
        </div>
</template>

<style scoped>
.mode-select-belt ul {
  display: flex;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.mode-select-belt button {
  cursor: pointer;
  padding: 6px 12px;
  border: 1px solid #ccc;
  background: #fff;
}

.mode-select-belt button[aria-pressed="true"] {
  background: #f0f0f0;
}
</style>
```

## frontend/src/components/Mirocore/Expressive.vue
```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const expressiveCanvas = ref<HTMLCanvasElement | null>(null);
let animationFrameId: number | null = null;
let startTime: number | null = null;

const props = withDefaults(
  defineProps<{
    faceSize?: number
  }>(),
  {
    faceSize: 200
  }
)

const botStatus = ref<"idle" | "speaking" | "thinking" | "listening" | "offline" >("idle")

onMounted(() => {
  const canvas =  expressiveCanvas.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1

  const baseWidth = 200
  const baseHeight = 100
  const width = props.faceSize
  const height = width / 2
  const scale = width / baseWidth

  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)

  canvas.style.height = `${height}px`
  canvas.style.width = `${width}px`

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

function drawEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  distance: number,
  offset: number,
  element: "left" | "right",
  openness: number,
): void{
  ctx.beginPath()
  // 縦半径は？
  const radiusX = radius
  const radiusY = Math.max(1, radius * openness)
  // ellipse()を使って目を描画する
  if(element === "left"){
    ctx.ellipse(x - distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2)
  }else{
    ctx.ellipse(x + distance, y + offset, radiusX, radiusY, 0, 0, Math.PI * 2)
  }
  ctx.fillStyle = '#232b2a'
  ctx.fill()
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  offsetY: number,
  curve: number,
  width: number,
): void{
  ctx.beginPath()
  ctx.moveTo(x - width / 2, y + offsetY)
  ctx.quadraticCurveTo(x, y + offsetY + curve, x + width / 2, y + offsetY)
  ctx.strokeStyle = "#232b2a"
  ctx.lineWidth = 4
  ctx.lineCap = "round"
  ctx.stroke()
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  openness: number,
): void{
  // 目のパラメータ
  const eyeRadius = 16
  const eyeDistance = 55
  const eyeOffset = -25

  // 口のパラメータ
  const mouthWidth = 40
  const mouthOffsetY = 20
  const mouthCurve = 18

  // 目の表示関数
  drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "left", openness)
  drawEyes(ctx, centerX, centerY, eyeRadius, eyeDistance, eyeOffset, "right", openness)
  // 口の表示関数
  drawMouth(ctx, centerX, centerY, mouthOffsetY, mouthCurve, mouthWidth)
}

function calculateOpenness(
  timestamp: number
): number{
  const blinkInterval = 4000
  const blinkDuration = 200
  
  const phase = timestamp % blinkInterval
  const blinkStart = blinkInterval - blinkDuration

  if (phase < blinkStart){
    return 1
  }
  const progress = (phase - blinkStart) / blinkDuration

  return 1 - Math.sin(progress * Math.PI)
}

function MirocFaceAnimation(
  timestamp: number,
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
): void{
  if(startTime === null){
    startTime = timestamp
  }
  const elapsed = timestamp - startTime
  // 前の描写の削除
  ctx.clearRect(0, 0, width, height)
  // opennessの計算・更新
  const newOpenness = calculateOpenness(elapsed)
  // drawFace()を呼び出す
  drawFace(ctx, centerX, centerY, newOpenness)
  // 次のフレームの呼び出し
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
  width: 100%;
  display: flex;
  justify-content: center;
}

#expressive-canvas {
  display: block;
  width: 100%;
  height: auto;
}
</style>
```
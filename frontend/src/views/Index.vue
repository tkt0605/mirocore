<script setup lang="ts">
import Expressive from '../components/Mirocore/Expressive.vue';
import PromptBar from '../components/Mirocore/PromptBar.vue';
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const modes = [
  { id: "memory_get", text: "聞く" },
  { id: "memory_post", text: "覚える" },
]
const botStatus = ref<"idle" | "speaking" | "thinking" | "listening" | "error">("idle")
const selectMode = (mode: (typeof modes)[number]['id']) => {
    selected_mode.value = mode
    console.log("選択されたモード：", selected_mode.value)
}

const selected_mode = ref<typeof modes[number]['id']>('memory_get')

const placeholder = computed(() => {
  if (selected_mode.value === "memory_get"){
    return "ここに聞きたいことを入力してください"
  } else if (selected_mode.value === "memory_post"){
    return "ここに覚えてほしいことを入力してください"
  }else if (selected_mode.value === "memory_read"){
    return "ここに検索したいことを入力してください"
  }
  return undefined
})

const onPromptFocus = ():void => {
  if(botStatus.value === "idle"){
    botStatus.value = "listening"
  }
}
const onPromptBlur = (event: FocusEvent): void=>{
  const form = event.currentTarget;
  const next = event.relatedTarget;
  if ( form instanceof HTMLFormElement && next instanceof Node && form.contains(next) ){
    return;
  }
  if (botStatus.value === "listening"){
    botStatus.value = "idle"
  }
}

const setTimeoutChangeStatus = (nowStatus: "idle" | "speaking" | "thinking" | "listening" | "error"): void => {
  if(botStatus.value !== nowStatus && nowStatus === "listening"){
    botStatus.value = "thinking"
  }
}

const submitPrompt = (text: string) => {
  setTimeoutChangeStatus("listening")
  botStatus.value = "thinking"
  setTimeout(() => {
    setTimeoutChangeStatus("idle")
    router.push({
        name: 'output',
        query: {
            mode: selected_mode.value,
            prompt: text,
            status: botStatus.value,
        }
    })
  }, 1800)
}

</script>

<template>
  <div class="home">
    <section class="face-block">
      <Expressive :face-size="240" :bot-status="botStatus"/>
      <div class="greeting">
        <h1>今日は、何を覚えておこう？</h1>
        <p>あなたの記憶を大切に保管します。</p>
      </div>
    </section>
    <div class="composer-block">
      <ModeSlecter @submit-mode="selectMode" />
      <PromptBar 
        :placeholder="placeholder"
        @focusin="onPromptFocus"
        @focusout="onPromptBlur"
        @submit-prompt="submitPrompt"
      />
    </div>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  box-sizing: border-box;
  width: min(100%, 680px);
  height: 100%;
  padding: 32px 24px;
}

.face-block,
.composer-block {
  width: 100%;
}

.face-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.greeting {
  text-align: center;
}

.greeting h1 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -0.24px;
  line-height: 118%;
  color: var(--text-h);
}

.greeting p {
  font-size: 16px;
  color: var(--text);
}

.composer-block {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>

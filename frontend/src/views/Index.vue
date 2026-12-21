<script setup lang="ts">
import Expressive from '../components/Mirocore/Expressive.vue';
import PromptBar from '../components/Mirocore/PromptBar.vue';
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue';
import { computed, ref, onUnmounted } from 'vue';
import { useBotStatus } from '../composables/useBotStatus';
import { postReply, searchMemory, writeMemory } from '../api';

let submissionId = 0
const { status, dispatch} = useBotStatus();
const modes = [
    { id: "memory_get", text: "聞く" },
    { id: "memory_post", text: "覚える" },
    { id: "memory_search", text: "検索" },
]
const selectMode = (mode: (typeof modes)[number]['id']) => {
    selected_mode.value = mode
}

const selected_mode = ref<typeof modes[number]['id']>('memory_get')

const placeholder = computed(() => {
  if (selected_mode.value === "memory_get"){
    return "ここに聞きたいことを入力してください"
  } else if (selected_mode.value === "memory_post"){
    return "ここに覚えてほしいことを入力してください"
  }else if (selected_mode.value === "memory_search"){
    return "ここに検索したいことを入力してください"
  }
  return undefined
})

const onPromptFocus = ():void => {
  if(status.value === "idle"){
    dispatch("START_LISTENING")
  }
}
const onPromptBlur = (event: FocusEvent): void=>{
  const form = event.currentTarget;
  const next = event.relatedTarget;
  if ( form instanceof HTMLFormElement && next instanceof Node && form.contains(next) ){
    return;
  }
  if (status.value === "listening") {
    dispatch("NOT_FOCUSED")
  }
}

const botReply = ref<string | null>(null)
const serachResults = ref<string[] | null>(null)
let timeoutId: ReturnType<typeof setTimeout> | null = null

const clearReply = () => {
  botReply.value = null
  serachResults.value = null
}

const submitPrompt = (text: string) => {
  dispatch("CONFIRM_INPUT")
  const current = ++submissionId
  if(timeoutId !== null){
    clearTimeout(timeoutId)
  }
  timeoutId = setTimeout(async() => {
    if(current !== submissionId){
      return
    }
    timeoutId = null
    try{
      const userName = "takato"
      if (selected_mode.value === "memory_get") {
        const response = await postReply(userName, text)
        if (current !== submissionId) {
          return
        }
        clearReply()
        botReply.value = response.reply
        dispatch("REPLY_READY")
      }else if (selected_mode.value === "memory_post") {
        const response = await writeMemory(userName, text)
        if (current !== submissionId) {
          return
        }
        clearReply()
        botReply.value = response.message
        dispatch("REPLY_READY")
      }else if(selected_mode.value === "memory_search") {
        const response = await searchMemory(userName, text)
        if (current !== submissionId) {
          return
        }
        clearReply()
        serachResults.value = response.results
        dispatch("REPLY_READY")
      }
    }catch(error){
      if (current === submissionId){
        console.error(error)
        dispatch("FAILED")
      }
    }
  }, 1800)
}

onUnmounted(() => {
  submissionId++
  if(timeoutId !== null){
    clearTimeout(timeoutId)
    timeoutId = null
  }
})

</script>

<template>
  <div class="home">
    <section class="face-block">
      <Expressive :face-size="240" :bot-status="status"/>
      <div class="greeting">
        <h1>今日は、何を覚えておこう？</h1>
        <p>あなたの記憶を大切に保管します。</p>
      </div>
    </section>
    <div class="composer-block">
      <PromptBar 
      :placeholder="placeholder"
      @focusin="onPromptFocus"
      @focusout="onPromptBlur"
      @submit-prompt="submitPrompt"
      />
      <ModeSlecter @submit-mode="selectMode" />
    </div>
  </div>
  <div class="output-block" v-if="botReply">
    <p>{{ botReply }}</p>
  </div>
  <div class="output-block" v-if="serachResults">
    <ul>
      <li v-for="result in serachResults" :key="result">{{ result }}</li>
      <li v-if="serachResults.length === 0">検索結果がありません</li>
    </ul>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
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
  gap: 12px;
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

<script setup lang="ts">
import Expressive from '../components/Mirocore/Expressive.vue';
import PromptBar from '../components/Mirocore/PromptBar.vue';
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue';
import { computed, ref, onUnmounted } from 'vue';
import { 
  useRouter,
  isNavigationFailure,
  NavigationFailureType,
} from 'vue-router';
import { useBotStatus } from '../composables/useBotStatus';
import { postReply } from '../api';


const router = useRouter();
let submissionId = 0
const { status, dispatch} = useBotStatus();
const modes = [
  { id: "memory_get", text: "聞く" },
  { id: "memory_post", text: "覚える" },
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
  }else if (selected_mode.value === "memory_read"){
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
let timeoutId: ReturnType<typeof setTimeout> | null = null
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
      // outputページでの画面転移用のコード
      // const response =await router.push({
      //   name: 'output',
      //   query: {
      //     mode: selected_mode.value,
      //     prompt: text,
      //   }
      // })

      // replyを呼び出すAPI
      const userName = "takato"
      const response = await postReply(userName, text)
      botReply.value = response.reply
      dispatch("REPLY_READY")

      if (current === submissionId){
        if(isNavigationFailure(response, NavigationFailureType.aborted)){
          console.warn('Navigation aborted')
          dispatch("FAILED")
          return
        }else if (isNavigationFailure(response, NavigationFailureType.cancelled)){
          console.warn('Navigation cancelled')
          if(status.value === "thinking" ){
            dispatch("RETURN_TO_PAGE")
          }
          return
        }else if (isNavigationFailure(response, NavigationFailureType.duplicated)){
          console.warn('Navigation duplicated')
          console.log("既に現在のページを表示しています")
          if(status.value === "thinking"){
            dispatch("RETURN_TO_PAGE")
          }
          return
        }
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

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import Expressive from '../components/Mirocore/Expressive.vue'
import PromptBar from '../components/Mirocore/PromptBar.vue'
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue'

const router = useRouter()
const selectedMode = ref<'memory_get' | 'memory_write'>('memory_write')

// 上のモードの切り替えごとにplaceholderを変更する。
const placeholder = computed((): string => {
  if (selectedMode.value === 'memory_get') {
    return '探したいことを入力してください'
  }
  return 'ここに記憶したいことを入力してください'
})

const selectMode = (mode: string): void => {
  if (mode === 'memory_get' || mode === 'memory_write') {
    selectedMode.value = mode
  }
}

const submitPrompt = (text: string): void => {
  router.push({
    name: 'output',
    query: {
      mode: selectedMode.value,
      prompt: text,
    },
  })
}
</script>

<template>
  <div class="home">
    <section class="face-block">
      <Expressive :face-size="240" />
      <div class="greeting">
        <h1>今日は、何を覚えておこう？</h1>
        <p>あなたの記憶を大切に保管します。</p>
      </div>
    </section>
    <div class="composer-block">
      <ModeSlecter @submit-mode="selectMode" />
      <PromptBar :placeholder="placeholder" @submit-prompt="submitPrompt" />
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

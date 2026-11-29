<script setup lang="ts">
import Expressive from '../components/Mirocore/Expressive.vue';
import PromptBar from '../components/Mirocore/PromptBar.vue';
import ModeSlecter from '../components/Mirocore/ModeSlecter.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const selected_mode = ref<string>('memory_get');

const SelectedMode = (mode: string) => {
    selected_mode.value = mode
    console.log("選択されたモード：", selected_mode.value)
}
const submitPrompt = (text: string) => {
    router.push({
        name: 'output',
        query: {
            mode: selected_mode.value,
            prompt: text,
        }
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

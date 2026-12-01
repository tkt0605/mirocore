<script setup lang="ts">
import { ref } from 'vue'
const Prompttext = ref('')


const props = defineProps<{
    placeholder: string | undefined
}>()

const emit = defineEmits<{
    (e: "submit-prompt", text: string): void
}>()

const SubmitPrompt = (): void => {
    const text = Prompttext.value.trim()
    if (text === ""){
        return
    }
    emit("submit-prompt", text)
}

const onKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Enter" && !event.shiftKey) {
        if (event.isComposing) {
            return
        }
        event.preventDefault()
        SubmitPrompt()
    } else if (event.key === "Escape") {
        Prompttext.value = ""
        event.preventDefault()
    }
}

</script>

<template>
  <form class="prompt-bar" @submit.prevent="SubmitPrompt">
    <textarea
      v-model="Prompttext"
      rows="3"
      :placeholder="placeholder"
      aria-label="記憶の内容"
      @keydown="onKeydown"
    />
    <div class="prompt-bar-footer">
      <button type="submit" aria-label="送信">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
      </button>
    </div>
  </form>
</template>

<style scoped>
.prompt-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  width: 100%;
  margin-inline: auto;
  padding: 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--shadow-sm);
}

.prompt-bar:focus-within {
  border-color: var(--text-h);
}

.prompt-bar textarea {
  width: 100%;
  min-height: 80px;
  resize: none;
  border: 0;
  background: transparent;
  color: var(--text-h);
  font: inherit;
  line-height: 145%;
}

.prompt-bar textarea::placeholder {
  color: var(--text);
}

.prompt-bar textarea:focus {
  outline: none;
}

.prompt-bar-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.prompt-bar button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--text-h);
  color: var(--bg);
  cursor: pointer;
}

.prompt-bar button:focus-visible {
  outline: 2px solid var(--text-h);
  outline-offset: 2px;
}
</style>

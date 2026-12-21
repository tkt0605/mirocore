<script setup lang="ts">
import { ref } from 'vue';
const modes = [
    { id: "memory_get", text: "聞く" },
    { id: "memory_post", text: "覚える" },
    { id: "memory_search", text: "検索" },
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
  gap: 0;
  width: fit-content;
  margin: 0 auto;
  padding: 4px;
  list-style: none;
  background: var(--surface);
  border-radius: 999px;
}

.mode-select-belt button {
  cursor: pointer;
  padding: 8px 24px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
}

.mode-select-belt button[aria-pressed='true'] {
  background: var(--bg);
  color: var(--text-h);
  box-shadow: var(--shadow-sm);
}

.mode-select-belt button:focus-visible {
  outline: 2px solid var(--text-h);
  outline-offset: 2px;
}
</style>

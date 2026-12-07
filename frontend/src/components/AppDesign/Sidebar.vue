<!-- サイドバーのコンポーネント -->
<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ref } from 'vue'

const chats = ref<Chat[]>([])
const memories = ref<Memory[]>([])

// const props = defineProps<{
//   isOpen: boolean
// }>()

// const emit = defineEmits<{
//     (e: 'toggle-sidebar'): void
// }>()



</script>

<template>
    <div class="sidebar">
        <nav aria-label="メイン固定メニュー" class="sidebar-fixed-menu">
          <RouterLink to="/" class="sidebar-link">新規会話</RouterLink>
          <RouterLink to="/output" class="sidebar-link">記憶を見る</RouterLink>
          <button class="sidebar-link">記憶を検索</button>
        </nav>
        <!-- 会話履歴 -->
        <section class="sidebar-chat-history">
          <p>会話履歴</p>
          <ul>
            <li v-for="chat in chats" :key="chat.id">
              <RouterLink :to="`/c/${chat.id}`" class="sidebar-link">{{ chat.title }}</RouterLink>
            </li>
          </ul>
        </section>
        <!-- 記憶 -->
        <section class="sidebar-memory">
          <p>記憶</p>
          <ul>
            <li v-for="memory in memories" :key="memory.id">
              <RouterLink :to="`/m/${memory.id}`" class="sidebar-link">{{ memory.title }}</RouterLink>
            </li>
          </ul>
        </section>
    </div>
</template>

<style scoped>
.sidebar {
  box-sizing: border-box;
  padding: 4px 16px 16px;
}
nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
}


</style>
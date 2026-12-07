<!-- サイドバーのコンポーネント -->
<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ref } from 'vue'

type Chats = {
  id: string
  title: string
}

type Memories = {
  id: string
  title: string
}

const chats = ref<Chats[]>(
  Array.from({ length: 30 }, (_, index) => ({
    id: String(index + 1),
    title: `会話履歴 ${index + 1}`
  }))
)

const memories = ref<Memories[]>(
  Array.from({ length: 30 }, (_, index) => ({
    id: String(index + 1),
    title: `記憶データ ${index + 1}`
  }))
)
</script>

<template>
    <div class="sidebar">
        <nav aria-label="メイン固定メニュー" class="sidebar-fixed-menu">
          <RouterLink to="/" class="sidebar-link">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="20" height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="sidebar-icon">
              <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="m16 5 3 3"/>
              <path d="m18 3 3 3-10 10-4 1 1-4Z"/>
            </svg>
            <span>新規会話</span>
          </RouterLink>
          <RouterLink to="/output" class="sidebar-link">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="20" height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="sidebar-icon">
              <path d="M12 5a3 3 0 0 0-6-.5A4 4 0 0 0 4 11a4 4 0 0 0 2 7 3 3 0 0 0 6 1Z"/>
              <path d="M12 5a3 3 0 0 1 6-.5A4 4 0 0 1 20 11a4 4 0 0 1-2 7 3 3 0 0 1-6 1Z"/>
              <path d="M6 8c0 2 2 3 3 3"/>
              <path d="M18 8c0 2-2 3-3 3"/>
              <path d="M6 18c0-2 1-3 3-3"/>
              <path d="M18 18c0-2-1-3-3-3"/>
            </svg>
            <span>記憶を見る</span>
          </RouterLink>
          <button type="button" class="sidebar-link sidebar-search-memory">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="20" height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <circle cx="11" cy="11" r="7"/>
              <path d="m16 16 5 5"/>
            </svg>
            <span>記憶を検索</span>
          </button>
        </nav>
        <!-- 会話履歴 -->
        <section class="sidebar-chat-history">
          <h2 class="sidebar-section-index">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="20" height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <path d="M16 3H5a2 2 0 0 0-2 2v12l4-4h9a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z"/>
              <path d="M21 8v13l-4-4h-7"/>
            </svg>
            <span class="sidebar-section-title">会話履歴</span>
          </h2>
          <ul class="sideber-section-list">
            <li v-for="chat in chats" :key="chat.id" class="sidebar-chat-history-item">
              <RouterLink :to="`/c/${chat.id}`" class="sidebar-link">{{ chat.title }}</RouterLink>
            </li>
          </ul>
        </section>
        <!-- 記憶 -->
        <section class="sidebar-memory">
          <h2 class="sidebar-section-index">
            <svg xmlns="http://www.w3.org/2000/svg"
              width="20" height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="sidebar-icon">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M3 5v14a9 3 0 0 0 18 0V5"/>
                <path d="M3 12a9 3 0 0 0 18 0"/>
            </svg>
            <span class="sidebar-section-title">記憶一覧</span>
          </h2>
          <ul class="sideber-section-list">
            <li v-for="memory in memories" :key="memory.id" class="sidebar-memory-item">
              <RouterLink :to="`/m/${memory.id}`" class="sidebar-link">{{ memory.title }}</RouterLink>
            </li>
          </ul>
        </section>
    </div>
</template>

<style scoped>
.sidebar {
  box-sizing: border-box;
  padding: 4px 8px 8px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}
nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-fixed-menu {


}
.sidebar-chat-history {

}
.sidebar-memory {

}
.sidebar-link{
  padding: 4px 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #000;
  font-size: 16px;
  border-radius: 8px;
}
.sidebar-link:hover {
  background-color: #f0f0f0;
}

.sidebar-search-memory {
  text-align: left;
  background-color: transparent;
  cursor: pointer;
  border: none;
}

.sidebar-section-index {
  margin: 8px 0 0 0;
  padding: 4px 8px;
  display: flex;
  align-items: center;
  gap: 8px;

}
.sidebar-section-title{
  font-size: 14px;
  font-weight: 500;
}
.sideber-section-list {
  list-style: none;
  padding-left: 16px;
  margin: 0;
}
.sidebar-chat-history-item {

}
.sidebar-memory-item {
}
</style>  
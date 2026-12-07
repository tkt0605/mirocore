<!-- サイドバーのコンポーネント -->
<script setup lang="ts">
import { RouterLink } from 'vue-router'
// const props = defineProps<{
//   isOpen: boolean
// }>()

// const emit = defineEmits<{
//     (e: 'toggle-sidebar'): void
// }>()



</script>

<template>
    <aside class="sidebar">
        <nav aria-label="メイン固定メニュー">
          <RouterLink to="/" class="sidebar-fixed-menu">新規会話</RouterLink>
          <RouterLink to="/output" class="sidebar-fixed-menu">記憶を見る</RouterLink>
        </nav>
        <nav aria-label="サブ動的に変化するメニュー">
          <div class="sidebar-history">
            <p>会話履歴</p>
          </div>
          <RouterLink to="/output" class="sidebar-link">第1番の記憶</RouterLink>
          <RouterLink to="/output" class="sidebar-link">第2番の記憶</RouterLink>
          <RouterLink to="/output" class="sidebar-link">第3番の記憶</RouterLink>
          <RouterLink to="/output" class="sidebar-link">第4番の記憶</RouterLink>
          <RouterLink to="/output" class="sidebar-link">第5番の記憶</RouterLink>
        </nav>
    </aside>
</template>

<style scoped>
.sidebar {
  position: relative;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 240px;
  height: 100%;
  padding: 54px 16px 16px;
  border-right: 1px solid var(--border);
  background: var(--bg);
}
nav {
  display: flex;
  flex-direction: column;
  gap: 12px;
}


</style>
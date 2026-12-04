<!-- サイドバーのコンポーネント -->
<script setup lang="ts">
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
        </nav>
        <nav aria-label="サブ動的に変化するメニュー">
        </nav>
    </aside>
</template>

<style scoped>
.sidebar {
  position: absolute;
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
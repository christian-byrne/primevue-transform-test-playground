<template>
  <div class="analytics-panel">
    <div class="analytics-header">
      <i :class="icon"></i>
      {{ title }}
      <Button
        v-if="showClear"
        icon="pi pi-times"
        size="small"
        text
        @click="$emit('clear')"
        style="margin-left: auto;"
      />
    </div>
    <div class="analytics-content">
      <slot />
    </div>
  </div>
</template>

<script setup>
import Button from 'primevue/button'

defineProps({
  title: String,
  icon: String,
  showClear: Boolean
})

defineEmits(['clear'])
</script>

<style scoped>
.analytics-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.analytics-header {
  padding: 16px;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
  font-weight: 600;
  color: #1e293b;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.analytics-content {
  padding: 16px;
  height: calc(100% - 57px);
  overflow-y: auto;
  font-size: 12px;
}
</style>
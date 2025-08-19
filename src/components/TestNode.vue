<template>
  <div 
    ref="nodeRef"
    :id="nodeId"
    class="test-node" 
    :style="{ 
      left: position.x + 'px', 
      top: position.y + 'px',
      zIndex: isActive ? 1000 : 1
    }"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <h4>{{ title }}</h4>
    <p>{{ description }}</p>
    
    <div class="node-controls">
      <!-- Component-specific overlay triggers -->
      <Select 
        v-if="componentType === 'select'"
        v-model="selectedValue"
        :options="selectOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Select an option"
        :appendTo="appendTarget"
        @show="handleOverlayShow"
        @hide="handleOverlayHide"
      />
      
      <Popover 
        v-else-if="componentType === 'popover'"
        ref="popoverRef"
        :appendTo="appendTarget"
      >
        <template #default>
          <div style="padding: 16px; min-width: 200px;">
            <h5 style="margin: 0 0 8px;">Popover Content</h5>
            <p style="margin: 0; font-size: 12px;">This is a test popover with some content.</p>
          </div>
        </template>
      </Popover>
      
      <AutoComplete
        v-if="componentType === 'autocomplete'"
        v-model="autocompleteValue"
        :suggestions="autocompleteSuggestions"
        @complete="searchAutocomplete"
        placeholder="Start typing..."
        :appendTo="appendTarget"
        @show="handleOverlayShow"
        @hide="handleOverlayHide"
      />
      
      <DatePicker
        v-else-if="componentType === 'datepicker'"
        v-model="dateValue"
        placeholder="Select a date"
        :appendTo="appendTarget"
        @show="handleOverlayShow"
        @hide="handleOverlayHide"
      />
      
      <Button 
        v-else-if="componentType === 'tooltip'"
        label="Hover for Tooltip"
        v-tooltip="tooltipConfig"
        @mouseenter="handleTooltipShow"
        @mouseleave="handleTooltipHide"
      />
      
      <div 
        v-else-if="componentType === 'contextmenu'"
        style="padding: 8px; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; cursor: pointer;"
        @contextmenu="showContextMenu"
        @click="debugContextMenu"
      >
        Right-click for Context Menu
        <ContextMenu 
          ref="contextMenuRef"
          :model="contextMenuItems"
          :appendTo="appendTarget"
        />
      </div>
      
      <Button 
        v-else
        :label="componentType"
        @click="triggerOverlay"
      />
    </div>
  </div>
</template>

<script setup>
import AutoComplete from 'primevue/autocomplete'
import Button from 'primevue/button'
import ContextMenu from 'primevue/contextmenu'
import DatePicker from 'primevue/datepicker'
import Popover from 'primevue/popover'
import Select from 'primevue/select'
import { computed, nextTick, onMounted, ref } from 'vue'
import { useAnalyticsStore } from '../stores/analytics.js'

const props = defineProps({
  nodeId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  componentType: {
    type: String,
    default: 'select'
  },
  position: {
    type: Object,
    required: true
  },
  strategy: {
    type: String,
    default: 'default'
  }
})

const analytics = useAnalyticsStore()

// Component refs
const nodeRef = ref()
const popoverRef = ref()
const contextMenuRef = ref()

// State
const isActive = ref(false)
const selectedValue = ref(null)
const autocompleteValue = ref('')
const dateValue = ref(null)

// Options and data
const selectOptions = ref([
  { label: 'Option 1', value: 'opt1' },
  { label: 'Option 2', value: 'opt2' },
  { label: 'Option 3', value: 'opt3' },
  { label: 'Long Option Name That Tests Wrapping', value: 'opt4' }
])

const contextMenuItems = ref([
  { 
    label: 'Edit', 
    icon: 'pi pi-pencil', 
    command: () => {
      analytics.logEvent('interaction', 'Context menu: Edit', { nodeId: props.nodeId })
    }
  },
  { 
    label: 'Copy', 
    icon: 'pi pi-copy', 
    command: () => {
      analytics.logEvent('interaction', 'Context menu: Copy', { nodeId: props.nodeId })
    }
  },
  { 
    label: 'Delete', 
    icon: 'pi pi-trash', 
    command: () => {
      analytics.logEvent('interaction', 'Context menu: Delete', { nodeId: props.nodeId })
    }
  }
])

const autocompleteSuggestions = ref([])
const allSuggestions = [
  'Apple', 'Banana', 'Cherry', 'Date', 'Elderberry',
  'Fig', 'Grape', 'Honeydew', 'Ice Cream', 'Jackfruit'
]

const tooltipText = ref('This is a tooltip that tests positioning with transforms')

// Computed append target based on strategy
const appendTarget = computed(() => {
  switch (props.strategy) {
    case 'body':
      return 'body'
    case 'self':
      return 'self'
    case 'parent':
      return '.transform-container'
    case 'canvas':
      return '.transform-canvas'
    default:
      return 'body'
  }
})

// Tooltip configuration based on strategy
const tooltipConfig = computed(() => {
  const baseConfig = {
    value: tooltipText.value,
    pt: { 
      root: { 
        style: 'z-index: 9999;' 
      } 
    }
  }
  
  // For tooltip, we need to handle appendTo differently since it's a directive
  if (props.strategy === 'self') {
    // Tooltip directive doesn't support appendTo="self" directly
    // We'll need a different approach for tooltips in transform containers
    baseConfig.pt.root.style += ' position: absolute;'
  }
  
  return baseConfig
})

// Event handlers
function handleClick(e) {
  isActive.value = !isActive.value
  
  if (props.componentType === 'popover' && popoverRef.value) {
    popoverRef.value.toggle(e)
  }
  
  analytics.logEvent('interaction', `Node clicked: ${props.title}`, {
    nodeId: props.nodeId,
    componentType: props.componentType,
    position: props.position,
    strategy: props.strategy
  })
}

function handleMouseEnter() {
  isActive.value = true
}

function handleMouseLeave() {
  if (props.componentType !== 'tooltip') {
    isActive.value = false
  }
}

function handleOverlayShow() {
  analytics.trackOverlay(`${props.nodeId}-overlay`, {
    x: props.position.x,
    y: props.position.y,
    triggerElement: nodeRef.value
  }, nodeRef.value)
  
  analytics.logEvent('overlay', `${props.componentType} overlay shown`, {
    nodeId: props.nodeId,
    strategy: props.strategy
  })
  
  // Measure positioning performance
  const startTime = performance.now()
  nextTick(() => {
    const endTime = performance.now()
    analytics.incrementPositioningAttempt(endTime - startTime)
  })
}

function handleOverlayHide() {
  analytics.untrackOverlay(`${props.nodeId}-overlay`)
  analytics.logEvent('overlay', `${props.componentType} overlay hidden`, {
    nodeId: props.nodeId
  })
}

function triggerOverlay(e) {
  // Handle non-contextmenu overlays
  analytics.logEvent('interaction', `${props.componentType} triggered`, {
    nodeId: props.nodeId
  })
}

function showContextMenu(e) {
  console.log('🔍 Context menu triggered!', e)
  e.preventDefault()
  
  if (contextMenuRef.value) {
    contextMenuRef.value.show(e)
    handleOverlayShow()
    console.log('🔍 Context menu shown successfully')
  } else {
    console.error('🔍 Context menu ref not found!')
  }
}

function debugContextMenu() {
  console.log('🔍 Debug click - Context menu ref:', contextMenuRef.value)
  console.log('🔍 Context menu items:', contextMenuItems.value)
  console.log('🔍 Component type:', props.componentType)
  console.log('🔍 Append target:', appendTarget.value)
}

function handleTooltipShow() {
  analytics.logEvent('overlay', 'Tooltip shown', {
    nodeId: props.nodeId,
    strategy: props.strategy
  })
}

function handleTooltipHide() {
  analytics.logEvent('overlay', 'Tooltip hidden', {
    nodeId: props.nodeId
  })
}

function searchAutocomplete(event) {
  const query = event.query.toLowerCase()
  autocompleteSuggestions.value = allSuggestions.filter(item => 
    item.toLowerCase().includes(query)
  )
}

onMounted(() => {
  analytics.logEvent('lifecycle', `Node mounted: ${props.title}`, {
    nodeId: props.nodeId,
    componentType: props.componentType
  })
})
</script>

<style scoped>
.node-controls {
  margin-top: auto;
}

.test-node {
  user-select: none;
}

.test-node:hover {
  transform: translateY(-2px);
  transition: all 0.2s ease;
}
</style>
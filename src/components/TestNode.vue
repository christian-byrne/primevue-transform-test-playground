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
      
      <ContextMenu 
        v-else-if="componentType === 'contextmenu'"
        ref="contextMenuRef"
        :model="contextMenuItems"
        :appendTo="appendTarget"
      />
      
      <AutoComplete
        v-else-if="componentType === 'autocomplete'"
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
        v-tooltip.top="tooltipText"
      />
      
      <Button 
        v-else
        :label="componentType"
        @click="triggerOverlay"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useAnalyticsStore } from '../stores/analytics.js'
import Select from 'primevue/select'
import Popover from 'primevue/popover'
import Button from 'primevue/button'
import ContextMenu from 'primevue/contextmenu'
import AutoComplete from 'primevue/autocomplete'
import DatePicker from 'primevue/datepicker'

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
  { label: 'Edit', icon: 'pi pi-pencil', command: () => analytics.logEvent('interaction', 'Context menu: Edit') },
  { label: 'Copy', icon: 'pi pi-copy', command: () => analytics.logEvent('interaction', 'Context menu: Copy') },
  { label: 'Delete', icon: 'pi pi-trash', command: () => analytics.logEvent('interaction', 'Context menu: Delete') }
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
  if (props.componentType === 'contextmenu' && contextMenuRef.value) {
    contextMenuRef.value.show(e)
  }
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
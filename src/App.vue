<template>
  <div class="playground-layout">
    <!-- Header Controls -->
    <div class="header-panel">
      <div class="control-group">
        <label class="control-label">Positioning Strategy:</label>
        <Select
          v-model="currentStrategy"
          :options="strategies"
          optionLabel="label"
          optionValue="value"
          class="strategy-selector"
          @change="onStrategyChange"
        />
      </div>
      
      <div class="control-group">
        <label class="control-label">Component:</label>
        <Select
          v-model="currentComponent"
          :options="componentTypes"
          optionLabel="label"
          optionValue="value"
          style="min-width: 150px;"
          @change="onComponentChange"
        />
      </div>
      
      <div class="zoom-controls">
        <button class="zoom-button" @click="zoomOut" title="Zoom Out">−</button>
        <span class="zoom-level">{{ (transform.scale * 100).toFixed(0) }}%</span>
        <button class="zoom-button" @click="zoomIn" title="Zoom In">+</button>
        <button class="zoom-button" @click="resetView" title="Reset View">
          <i class="pi pi-refresh"></i>
        </button>
        <button class="zoom-button" @click="centerView" title="Center View">
          <i class="pi pi-stop"></i>
        </button>
      </div>
      
      <div class="control-group" style="margin-left: auto;">
        <Button 
          label="Add Test Node" 
          @click="addTestNode"
          size="small"
        />
        <Button 
          label="Clear All" 
          @click="clearAllNodes"
          severity="secondary"
          size="small"
        />
        <Button 
          label="Export Data" 
          @click="exportAnalytics"
          severity="help"
          size="small"
        />
      </div>
    </div>
    
    <!-- Left Analytics Panel -->
    <div class="left-analytics">
      <AnalyticsPanel 
        title="Transform Metrics" 
        icon="pi pi-arrows-alt"
      >
        <div class="metric-item">
          <span class="metric-label">Position X:</span>
          <span class="metric-value">{{ analytics.transformX.toFixed(1) }}px</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Position Y:</span>
          <span class="metric-value">{{ analytics.transformY.toFixed(1) }}px</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Scale:</span>
          <span class="metric-value">{{ (analytics.scale * 100).toFixed(1) }}%</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Visible Area:</span>
          <span class="metric-value">{{ visibleAreaInfo }}</span>
        </div>
        
        <hr style="margin: 16px 0; border: none; border-top: 1px solid #e9ecef;">
        
        <div class="metric-item">
          <span class="metric-label">Active Overlays:</span>
          <span class="metric-value">{{ analytics.activeOverlays.length }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Total Overlays:</span>
          <span class="metric-value">{{ analytics.overlayCount }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Positioning Attempts:</span>
          <span class="metric-value">{{ analytics.positioningAttempts }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Repositioning Events:</span>
          <span class="metric-value">{{ analytics.repositioningEvents }}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">Avg Position Time:</span>
          <span class="metric-value">{{ analytics.averagePositioningTime.toFixed(2) }}ms</span>
        </div>
      </AnalyticsPanel>
    </div>
    
    <!-- Main Canvas Area -->
    <div class="main-experiment-area">
      <div 
        ref="canvasRef"
        class="transform-canvas"
      >
        <div 
          class="transform-container"
          :style="{ transform: analytics.transformMatrix }"
        >
          <TestNode
            v-for="node in testNodes"
            :key="node.id"
            :nodeId="node.id"
            :title="node.title"
            :description="node.description"
            :componentType="node.componentType"
            :position="node.position"
            :strategy="currentStrategy"
          />
        </div>
      </div>
    </div>
    
    <!-- Right Analytics Panel -->
    <div class="right-analytics">
      <AnalyticsPanel 
        title="Strategy Analysis" 
        icon="pi pi-chart-line"
      >
        <div v-if="currentStrategyMetrics">
          <div class="metric-item">
            <span class="metric-label">Current Strategy:</span>
            <span class="metric-value">{{ currentStrategy }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Attempts:</span>
            <span class="metric-value">{{ currentStrategyMetrics.attempts || 0 }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Successes:</span>
            <span class="metric-value">{{ currentStrategyMetrics.successes || 0 }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Failures:</span>
            <span class="metric-value">{{ currentStrategyMetrics.failures || 0 }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Success Rate:</span>
            <span class="metric-value">{{ getSuccessRate() }}%</span>
          </div>
          
          <div v-if="currentStrategyMetrics.errors?.length > 0" style="margin-top: 16px;">
            <h5 style="margin: 0 0 8px; font-size: 11px; color: #dc2626;">Recent Errors:</h5>
            <div 
              v-for="error in currentStrategyMetrics.errors.slice(-3)" 
              :key="error.timestamp"
              class="log-entry log-error"
            >
              {{ error.message }}
            </div>
          </div>
        </div>
        
        <hr style="margin: 16px 0; border: none; border-top: 1px solid #e9ecef;">
        
        <h5 style="margin: 0 0 8px; font-size: 11px; color: #64748b;">All Strategies:</h5>
        <div 
          v-for="(metrics, strategy) in analytics.strategyMetrics" 
          :key="strategy"
          style="margin-bottom: 8px; padding: 8px; background: #f8f9fa; border-radius: 4px;"
        >
          <div style="font-weight: 600; font-size: 10px; color: #1e293b;">{{ strategy }}</div>
          <div style="font-size: 10px; color: #64748b;">
            {{ metrics.attempts || 0 }} attempts, 
            {{ metrics.successes || 0 }} successes
          </div>
        </div>
      </AnalyticsPanel>
    </div>
    
    <!-- Bottom Analytics Panel -->
    <div class="bottom-analytics">
      <AnalyticsPanel 
        title="Event Log" 
        icon="pi pi-list"
        :showClear="true"
        @clear="analytics.clearLogs"
      >
        <div class="log-container">
          <div 
            v-for="event in analytics.events.slice(0, 50)" 
            :key="event.id"
            :class="getLogEntryClass(event.type)"
          >
            <span style="opacity: 0.7;">{{ formatTimestamp(event.timestamp) }}</span>
            [{{ event.strategy }}] {{ event.message }}
            <span v-if="event.data" style="opacity: 0.8;">
              {{ formatEventData(event.data) }}
            </span>
          </div>
          <div v-if="analytics.events.length === 0" class="log-entry" style="opacity: 0.5; font-style: italic;">
            No events logged yet. Interact with components to see events.
          </div>
        </div>
      </AnalyticsPanel>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useAnalyticsStore } from './stores/analytics.js'
import { useTransformCanvas } from './composables/useTransformCanvas.js'

import TestNode from './components/TestNode.vue'
import AnalyticsPanel from './components/AnalyticsPanel.vue'
import Select from 'primevue/select'
import Button from 'primevue/button'

const analytics = useAnalyticsStore()

// Canvas setup
const canvasRef = ref()
const { transform, zoomIn, zoomOut, resetTransform, centerView, getVisibleBounds } = useTransformCanvas(canvasRef)

// Strategy and component selection
const currentStrategy = ref('body')
const currentComponent = ref('select')

const strategies = [
  { label: 'Body (Default)', value: 'body' },
  { label: 'Self Container', value: 'self' },
  { label: 'Transform Container', value: 'parent' },
  { label: 'Canvas Element', value: 'canvas' }
]

const componentTypes = [
  { label: 'Select Dropdown', value: 'select' },
  { label: 'Popover', value: 'popover' },
  { label: 'Context Menu', value: 'contextmenu' },
  { label: 'AutoComplete', value: 'autocomplete' },
  { label: 'Date Picker', value: 'datepicker' },
  { label: 'Tooltip', value: 'tooltip' }
]

// Test nodes
const testNodes = ref([
  {
    id: 'node-1',
    title: 'Test Node 1',
    description: 'Basic test node with overlay component',
    componentType: 'select',
    position: { x: 200, y: 200 }
  },
  {
    id: 'node-2',
    title: 'Test Node 2',
    description: 'Another test node for comparison',
    componentType: 'popover',
    position: { x: 500, y: 300 }
  },
  {
    id: 'node-3',
    title: 'Edge Case Node',
    description: 'Node near canvas boundary',
    componentType: 'contextmenu',
    position: { x: 1700, y: 100 }
  }
])

// Computed properties
const visibleAreaInfo = computed(() => {
  const bounds = getVisibleBounds()
  if (!bounds) return 'N/A'
  return `${Math.round(bounds.width)}×${Math.round(bounds.height)}`
})

const currentStrategyMetrics = computed(() => {
  return analytics.strategyMetrics[currentStrategy.value]
})

// Event handlers
function onStrategyChange() {
  analytics.setCurrentStrategy(currentStrategy.value)
  analytics.logEvent('config', `Strategy changed to: ${currentStrategy.value}`)
  
  // Update all test nodes
  testNodes.value.forEach(node => {
    node.strategy = currentStrategy.value
  })
}

function onComponentChange() {
  analytics.logEvent('config', `Component type changed to: ${currentComponent.value}`)
  
  // Update all test nodes to use the new component type
  testNodes.value.forEach(node => {
    node.componentType = currentComponent.value
  })
}

function resetView() {
  resetTransform()
  analytics.logEvent('control', 'Reset view')
}

function addTestNode() {
  const bounds = getVisibleBounds()
  const randomX = bounds ? bounds.left + Math.random() * bounds.width : Math.random() * 1000
  const randomY = bounds ? bounds.top + Math.random() * bounds.height : Math.random() * 800
  
  const newNode = {
    id: `node-${Date.now()}`,
    title: `Test Node ${testNodes.value.length + 1}`,
    description: `Generated test node with ${currentComponent.value}`,
    componentType: currentComponent.value,
    position: { x: Math.max(0, randomX), y: Math.max(0, randomY) }
  }
  
  testNodes.value.push(newNode)
  analytics.logEvent('control', 'Added test node', newNode)
}

function clearAllNodes() {
  const count = testNodes.value.length
  testNodes.value = []
  analytics.resetMetrics()
  analytics.logEvent('control', `Cleared all ${count} test nodes`)
}

function exportAnalytics() {
  const data = analytics.exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `overlay-analytics-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
  
  analytics.logEvent('control', 'Exported analytics data', { nodeCount: testNodes.value.length })
}

function getSuccessRate() {
  if (!currentStrategyMetrics.value) return 0
  const { attempts, successes } = currentStrategyMetrics.value
  if (attempts === 0) return 0
  return ((successes || 0) / attempts * 100).toFixed(1)
}

function getLogEntryClass(type) {
  const baseClass = 'log-entry'
  switch (type) {
    case 'interaction': return `${baseClass} log-info`
    case 'overlay': return `${baseClass} log-success`
    case 'control': return `${baseClass} log-info`
    case 'config': return `${baseClass} log-warning`
    case 'lifecycle': return `${baseClass} log-info`
    case 'error': return `${baseClass} log-error`
    default: return baseClass
  }
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    fractionalSecondDigits: 3
  })
}

function formatEventData(data) {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data === 'object') {
    return Object.entries(data)
      .map(([key, value]) => `${key}:${value}`)
      .join(', ')
  }
  return String(data)
}

// Watch for transform changes
watch(transform, (newTransform) => {
  analytics.updateTransform(newTransform.x, newTransform.y, newTransform.scale)
}, { deep: true })

// Initialize
onMounted(() => {
  analytics.setCurrentStrategy(currentStrategy.value)
  analytics.logEvent('lifecycle', 'Playground initialized')
  
  // Start performance monitoring
  let lastTime = performance.now()
  let frames = 0
  
  function updateFPS() {
    frames++
    const currentTime = performance.now()
    if (currentTime - lastTime >= 1000) {
      analytics.updatePerformanceMetrics({
        frameRate: Math.round((frames * 1000) / (currentTime - lastTime))
      })
      frames = 0
      lastTime = currentTime
    }
    requestAnimationFrame(updateFPS)
  }
  
  requestAnimationFrame(updateFPS)
})
</script>
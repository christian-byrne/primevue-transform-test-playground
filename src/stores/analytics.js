import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAnalyticsStore = defineStore('analytics', () => {
  // Transform metrics
  const transformX = ref(0)
  const transformY = ref(0)
  const scale = ref(1)
  const rotation = ref(0)
  
  // Overlay metrics
  const overlayCount = ref(0)
  const activeOverlays = ref([])
  const overlayPositions = ref([])
  const positioningAttempts = ref(0)
  const repositioningEvents = ref(0)
  
  // Performance metrics
  const renderTime = ref(0)
  const positioningTime = ref(0)
  const memoryUsage = ref(0)
  const frameRate = ref(60)
  
  // Event tracking
  const events = ref([])
  const maxEvents = 1000
  
  // Strategy tracking
  const currentStrategy = ref('default')
  const strategyMetrics = ref({})
  
  // Computed values
  const transformMatrix = computed(() => {
    return `translate(${transformX.value}px, ${transformY.value}px) scale(${scale.value}) rotate(${rotation.value}deg)`
  })
  
  const averagePositioningTime = computed(() => {
    if (positioningAttempts.value === 0) return 0
    return positioningTime.value / positioningAttempts.value
  })
  
  const overlayDensity = computed(() => {
    const canvasArea = 2000 * 2000 // Canvas size
    return overlayCount.value / (canvasArea / 1000000) // Per million pixels
  })
  
  // Actions
  function updateTransform(x, y, s, r = 0) {
    transformX.value = x
    transformY.value = y
    scale.value = s
    rotation.value = r
  }
  
  function logEvent(type, message, data = null) {
    const event = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      type,
      message,
      data,
      strategy: currentStrategy.value
    }
    
    events.value.unshift(event)
    
    // Keep only recent events
    if (events.value.length > maxEvents) {
      events.value = events.value.slice(0, maxEvents)
    }
  }
  
  function trackOverlay(overlayId, position, element) {
    const existing = activeOverlays.value.findIndex(o => o.id === overlayId)
    const overlayData = {
      id: overlayId,
      position,
      element,
      timestamp: Date.now(),
      strategy: currentStrategy.value
    }
    
    if (existing >= 0) {
      activeOverlays.value[existing] = overlayData
    } else {
      activeOverlays.value.push(overlayData)
      overlayCount.value++
    }
    
    overlayPositions.value.push({
      ...position,
      timestamp: Date.now(),
      overlayId
    })
  }
  
  function untrackOverlay(overlayId) {
    const index = activeOverlays.value.findIndex(o => o.id === overlayId)
    if (index >= 0) {
      activeOverlays.value.splice(index, 1)
    }
  }
  
  function incrementPositioningAttempt(duration = 0) {
    positioningAttempts.value++
    positioningTime.value += duration
  }
  
  function incrementRepositioning() {
    repositioningEvents.value++
  }
  
  function setCurrentStrategy(strategy) {
    currentStrategy.value = strategy
    if (!strategyMetrics.value[strategy]) {
      strategyMetrics.value[strategy] = {
        attempts: 0,
        successes: 0,
        failures: 0,
        totalTime: 0,
        errors: []
      }
    }
  }
  
  function updateStrategyMetric(strategy, metric, value) {
    if (!strategyMetrics.value[strategy]) {
      strategyMetrics.value[strategy] = {
        attempts: 0,
        successes: 0,
        failures: 0,
        totalTime: 0,
        errors: []
      }
    }
    
    if (metric === 'error') {
      strategyMetrics.value[strategy].errors.push({
        message: value,
        timestamp: Date.now()
      })
      strategyMetrics.value[strategy].failures++
    } else {
      strategyMetrics.value[strategy][metric] = value
    }
  }
  
  function updatePerformanceMetrics(metrics) {
    if (metrics.renderTime) renderTime.value = metrics.renderTime
    if (metrics.memoryUsage) memoryUsage.value = metrics.memoryUsage
    if (metrics.frameRate) frameRate.value = metrics.frameRate
  }
  
  function clearLogs() {
    events.value = []
  }
  
  function resetMetrics() {
    overlayCount.value = 0
    activeOverlays.value = []
    overlayPositions.value = []
    positioningAttempts.value = 0
    repositioningEvents.value = 0
    positioningTime.value = 0
    events.value = []
    strategyMetrics.value = {}
  }
  
  function exportData() {
    return {
      timestamp: Date.now(),
      transform: {
        x: transformX.value,
        y: transformY.value,
        scale: scale.value,
        rotation: rotation.value
      },
      overlays: {
        count: overlayCount.value,
        active: activeOverlays.value,
        positions: overlayPositions.value
      },
      performance: {
        positioningAttempts: positioningAttempts.value,
        repositioningEvents: repositioningEvents.value,
        averagePositioningTime: averagePositioningTime.value,
        renderTime: renderTime.value,
        frameRate: frameRate.value
      },
      strategies: strategyMetrics.value,
      events: events.value.slice(0, 100) // Last 100 events
    }
  }
  
  return {
    // State
    transformX,
    transformY,
    scale,
    rotation,
    overlayCount,
    activeOverlays,
    overlayPositions,
    positioningAttempts,
    repositioningEvents,
    renderTime,
    positioningTime,
    memoryUsage,
    frameRate,
    events,
    currentStrategy,
    strategyMetrics,
    
    // Computed
    transformMatrix,
    averagePositioningTime,
    overlayDensity,
    
    // Actions
    updateTransform,
    logEvent,
    trackOverlay,
    untrackOverlay,
    incrementPositioningAttempt,
    incrementRepositioning,
    setCurrentStrategy,
    updateStrategyMetric,
    updatePerformanceMetrics,
    clearLogs,
    resetMetrics,
    exportData
  }
})
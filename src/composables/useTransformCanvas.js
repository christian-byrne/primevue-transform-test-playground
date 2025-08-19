import { ref, onMounted, onUnmounted } from 'vue'
import { useAnalyticsStore } from '../stores/analytics.js'

export function useTransformCanvas(canvasRef) {
  const analytics = useAnalyticsStore()
  
  const transform = ref({
    x: 0,
    y: 0,
    scale: 1
  })
  
  const isDragging = ref(false)
  const lastMousePos = ref({ x: 0, y: 0 })
  
  // Mouse/touch event handlers
  function handleMouseDown(e) {
    if (e.target === canvasRef.value || e.target.closest('.transform-container')) {
      isDragging.value = true
      lastMousePos.value = { x: e.clientX, y: e.clientY }
      analytics.logEvent('interaction', 'Canvas drag started')
    }
  }
  
  function handleMouseMove(e) {
    if (!isDragging.value) return
    
    const deltaX = e.clientX - lastMousePos.value.x
    const deltaY = e.clientY - lastMousePos.value.y
    
    transform.value.x += deltaX
    transform.value.y += deltaY
    
    lastMousePos.value = { x: e.clientX, y: e.clientY }
    
    analytics.updateTransform(
      transform.value.x,
      transform.value.y,
      transform.value.scale
    )
  }
  
  function handleMouseUp() {
    if (isDragging.value) {
      isDragging.value = false
      analytics.logEvent('interaction', 'Canvas drag ended')
    }
  }
  
  function handleWheel(e) {
    e.preventDefault()
    
    const rect = canvasRef.value.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    
    // Calculate zoom
    const zoomIntensity = 0.1
    const delta = e.deltaY > 0 ? -zoomIntensity : zoomIntensity
    const newScale = Math.max(0.1, Math.min(5, transform.value.scale + delta))
    
    // Zoom towards mouse position
    const scaleChange = newScale - transform.value.scale
    const offsetX = (mouseX - transform.value.x) * scaleChange / transform.value.scale
    const offsetY = (mouseY - transform.value.y) * scaleChange / transform.value.scale
    
    transform.value.scale = newScale
    transform.value.x -= offsetX
    transform.value.y -= offsetY
    
    analytics.updateTransform(
      transform.value.x,
      transform.value.y,
      transform.value.scale
    )
    
    analytics.logEvent('interaction', `Zoom ${delta > 0 ? 'in' : 'out'}`, { 
      scale: newScale.toFixed(2),
      mousePos: { x: mouseX, y: mouseY }
    })
  }
  
  // Programmatic controls
  function zoomIn() {
    const newScale = Math.min(5, transform.value.scale + 0.2)
    transform.value.scale = newScale
    updateAnalytics()
    analytics.logEvent('control', 'Zoom in button', { scale: newScale.toFixed(2) })
  }
  
  function zoomOut() {
    const newScale = Math.max(0.1, transform.value.scale - 0.2)
    transform.value.scale = newScale
    updateAnalytics()
    analytics.logEvent('control', 'Zoom out button', { scale: newScale.toFixed(2) })
  }
  
  function resetTransform() {
    transform.value = { x: 0, y: 0, scale: 1 }
    updateAnalytics()
    analytics.logEvent('control', 'Reset transform')
  }
  
  function centerView() {
    if (canvasRef.value) {
      const rect = canvasRef.value.getBoundingClientRect()
      transform.value.x = (rect.width - 2000) / 2
      transform.value.y = (rect.height - 2000) / 2
      updateAnalytics()
      analytics.logEvent('control', 'Center view')
    }
  }
  
  function updateAnalytics() {
    analytics.updateTransform(
      transform.value.x,
      transform.value.y,
      transform.value.scale
    )
  }
  
  // Convert screen coordinates to canvas coordinates
  function screenToCanvas(screenX, screenY) {
    const rect = canvasRef.value.getBoundingClientRect()
    const canvasX = (screenX - rect.left - transform.value.x) / transform.value.scale
    const canvasY = (screenY - rect.top - transform.value.y) / transform.value.scale
    return { x: canvasX, y: canvasY }
  }
  
  // Convert canvas coordinates to screen coordinates
  function canvasToScreen(canvasX, canvasY) {
    const rect = canvasRef.value.getBoundingClientRect()
    const screenX = canvasX * transform.value.scale + transform.value.x + rect.left
    const screenY = canvasY * transform.value.scale + transform.value.y + rect.top
    return { x: screenX, y: screenY }
  }
  
  // Get visible canvas bounds
  function getVisibleBounds() {
    if (!canvasRef.value) return null
    
    const rect = canvasRef.value.getBoundingClientRect()
    const topLeft = screenToCanvas(0, 0)
    const bottomRight = screenToCanvas(rect.width, rect.height)
    
    return {
      left: topLeft.x,
      top: topLeft.y,
      right: bottomRight.x,
      bottom: bottomRight.y,
      width: bottomRight.x - topLeft.x,
      height: bottomRight.y - topLeft.y
    }
  }
  
  onMounted(() => {
    if (canvasRef.value) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      canvasRef.value.addEventListener('mousedown', handleMouseDown)
      canvasRef.value.addEventListener('wheel', handleWheel, { passive: false })
      
      // Initialize centered view
      setTimeout(centerView, 100)
    }
  })
  
  onUnmounted(() => {
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    if (canvasRef.value) {
      canvasRef.value.removeEventListener('mousedown', handleMouseDown)
      canvasRef.value.removeEventListener('wheel', handleWheel)
    }
  })
  
  return {
    transform,
    isDragging,
    zoomIn,
    zoomOut,
    resetTransform,
    centerView,
    screenToCanvas,
    canvasToScreen,
    getVisibleBounds
  }
}
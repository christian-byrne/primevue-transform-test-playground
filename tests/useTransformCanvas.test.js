import { describe, it, expect, vi } from 'vitest'
import { ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useTransformCanvas } from '../src/composables/useTransformCanvas.js'

// Mock analytics store
vi.mock('../src/stores/analytics.js', () => ({
  useAnalyticsStore: () => ({
    updateTransform: vi.fn(),
    logEvent: vi.fn()
  })
}))

describe('useTransformCanvas', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default transform values', () => {
    const canvasRef = ref(null)
    const { transform } = useTransformCanvas(canvasRef)
    
    expect(transform.value).toEqual({
      x: 0,
      y: 0,
      scale: 1
    })
  })

  it('should update zoom correctly', () => {
    const canvasRef = ref(null)
    const { transform, zoomIn, zoomOut } = useTransformCanvas(canvasRef)
    
    zoomIn()
    expect(transform.value.scale).toBe(1.2)
    
    zoomOut()
    expect(transform.value.scale).toBe(1)
    
    // Test bounds
    for (let i = 0; i < 30; i++) {
      zoomIn()
    }
    expect(transform.value.scale).toBeLessThanOrEqual(5)
    
    for (let i = 0; i < 50; i++) {
      zoomOut()
    }
    expect(transform.value.scale).toBeGreaterThanOrEqual(0.1)
  })

  it('should reset transform', () => {
    const canvasRef = ref(null)
    const { transform, zoomIn, resetTransform } = useTransformCanvas(canvasRef)
    
    // Modify transform
    transform.value.x = 100
    transform.value.y = 200
    zoomIn()
    
    expect(transform.value).not.toEqual({ x: 0, y: 0, scale: 1 })
    
    resetTransform()
    expect(transform.value).toEqual({ x: 0, y: 0, scale: 1 })
  })

  it('should convert screen to canvas coordinates', () => {
    // Mock canvas element
    const mockCanvas = {
      getBoundingClientRect: () => ({
        left: 100,
        top: 50,
        width: 800,
        height: 600
      })
    }
    
    const canvasRef = ref(mockCanvas)
    const { transform, screenToCanvas } = useTransformCanvas(canvasRef)
    
    // Set some transform values
    transform.value.x = 50
    transform.value.y = 25
    transform.value.scale = 2
    
    const canvasCoords = screenToCanvas(200, 150)
    
    // Expected: (200 - 100 - 50) / 2 = 25, (150 - 50 - 25) / 2 = 37.5
    expect(canvasCoords.x).toBe(25)
    expect(canvasCoords.y).toBe(37.5)
  })

  it('should convert canvas to screen coordinates', () => {
    // Mock canvas element
    const mockCanvas = {
      getBoundingClientRect: () => ({
        left: 100,
        top: 50,
        width: 800,
        height: 600
      })
    }
    
    const canvasRef = ref(mockCanvas)
    const { transform, canvasToScreen } = useTransformCanvas(canvasRef)
    
    // Set some transform values
    transform.value.x = 50
    transform.value.y = 25
    transform.value.scale = 2
    
    const screenCoords = canvasToScreen(25, 37.5)
    
    // Expected: 25 * 2 + 50 + 100 = 200, 37.5 * 2 + 25 + 50 = 150
    expect(screenCoords.x).toBe(200)
    expect(screenCoords.y).toBe(150)
  })

  it('should calculate visible bounds correctly', () => {
    // Mock canvas element
    const mockCanvas = {
      getBoundingClientRect: () => ({
        left: 0,
        top: 0,
        width: 800,
        height: 600
      })
    }
    
    const canvasRef = ref(mockCanvas)
    const { transform, getVisibleBounds } = useTransformCanvas(canvasRef)
    
    // Set transform values
    transform.value.x = -100
    transform.value.y = -50
    transform.value.scale = 0.5
    
    const bounds = getVisibleBounds()
    
    expect(bounds).toMatchObject({
      left: 200,   // (0 - (-100)) / 0.5
      top: 100,    // (0 - (-50)) / 0.5
      right: 1800, // (800 - (-100)) / 0.5
      bottom: 1300, // (600 - (-50)) / 0.5
      width: 1600,  // 1800 - 200
      height: 1200  // 1300 - 100
    })
  })
})
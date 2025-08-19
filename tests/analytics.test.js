import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAnalyticsStore } from '../src/stores/analytics.js'

describe('Analytics Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default values', () => {
    const analytics = useAnalyticsStore()
    
    expect(analytics.transformX).toBe(0)
    expect(analytics.transformY).toBe(0)
    expect(analytics.scale).toBe(1)
    expect(analytics.overlayCount).toBe(0)
    expect(analytics.positioningAttempts).toBe(0)
  })

  it('should update transform values', () => {
    const analytics = useAnalyticsStore()
    
    analytics.updateTransform(100, 200, 1.5)
    
    expect(analytics.transformX).toBe(100)
    expect(analytics.transformY).toBe(200)
    expect(analytics.scale).toBe(1.5)
  })

  it('should log events with proper structure', () => {
    const analytics = useAnalyticsStore()
    
    analytics.logEvent('test', 'Test message', { key: 'value' })
    
    expect(analytics.events).toHaveLength(1)
    expect(analytics.events[0]).toMatchObject({
      type: 'test',
      message: 'Test message',
      data: { key: 'value' }
    })
    expect(analytics.events[0]).toHaveProperty('timestamp')
    expect(analytics.events[0]).toHaveProperty('id')
  })

  it('should track overlays correctly', () => {
    const analytics = useAnalyticsStore()
    const mockElement = { id: 'test-element' }
    
    analytics.trackOverlay('overlay-1', { x: 10, y: 20 }, mockElement)
    
    expect(analytics.activeOverlays).toHaveLength(1)
    expect(analytics.overlayCount).toBe(1)
    expect(analytics.activeOverlays[0]).toMatchObject({
      id: 'overlay-1',
      position: { x: 10, y: 20 },
      element: mockElement
    })
  })

  it('should untrack overlays', () => {
    const analytics = useAnalyticsStore()
    const mockElement = { id: 'test-element' }
    
    analytics.trackOverlay('overlay-1', { x: 10, y: 20 }, mockElement)
    analytics.untrackOverlay('overlay-1')
    
    expect(analytics.activeOverlays).toHaveLength(0)
  })

  it('should calculate average positioning time', () => {
    const analytics = useAnalyticsStore()
    
    analytics.incrementPositioningAttempt(100)
    analytics.incrementPositioningAttempt(200)
    
    expect(analytics.positioningAttempts).toBe(2)
    expect(analytics.averagePositioningTime).toBe(150)
  })

  it('should manage strategy metrics', () => {
    const analytics = useAnalyticsStore()
    
    analytics.setCurrentStrategy('test-strategy')
    analytics.updateStrategyMetric('test-strategy', 'attempts', 5)
    analytics.updateStrategyMetric('test-strategy', 'successes', 3)
    
    expect(analytics.currentStrategy).toBe('test-strategy')
    expect(analytics.strategyMetrics['test-strategy']).toMatchObject({
      attempts: 5,
      successes: 3
    })
  })

  it('should export data with correct structure', () => {
    const analytics = useAnalyticsStore()
    
    analytics.updateTransform(10, 20, 2)
    analytics.logEvent('test', 'Test event')
    
    const exported = analytics.exportData()
    
    expect(exported).toHaveProperty('timestamp')
    expect(exported).toHaveProperty('transform')
    expect(exported).toHaveProperty('overlays')
    expect(exported).toHaveProperty('performance')
    expect(exported).toHaveProperty('strategies')
    expect(exported).toHaveProperty('events')
    
    expect(exported.transform).toMatchObject({
      x: 10,
      y: 20,
      scale: 2
    })
  })

  it('should reset metrics correctly', () => {
    const analytics = useAnalyticsStore()
    
    // Add some data
    analytics.updateTransform(100, 200, 1.5)
    analytics.logEvent('test', 'Test')
    analytics.trackOverlay('test', { x: 0, y: 0 }, {})
    analytics.incrementPositioningAttempt(100)
    
    // Reset
    analytics.resetMetrics()
    
    expect(analytics.overlayCount).toBe(0)
    expect(analytics.activeOverlays).toHaveLength(0)
    expect(analytics.positioningAttempts).toBe(0)
    expect(analytics.events).toHaveLength(0)
    expect(analytics.strategyMetrics).toEqual({})
  })
})
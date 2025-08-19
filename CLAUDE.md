# PrimeVue Overlay Transform Research

This repository was created as part of research into making PrimeVue overlay components work correctly with CSS transforms (scale/translate), similar to what's needed in ReactFlow-style applications.

## Research Context

The core problem: PrimeVue overlay components (Select, Popover, Tooltip, etc.) don't position correctly when their trigger elements are inside containers with CSS transforms. This is a common issue in:

- Node-graph libraries
- Zoom-able interfaces  
- Flow-chart applications
- Any UI with transform-based scaling/panning

## Key Research Areas

### Transform-based Positioning Challenges
- Overlays render to document.body by default
- Positioning calculations don't account for parent transforms
- getBoundingClientRect() returns screen coordinates, not transform-relative
- Scale affects both position and size requirements

### PrimeVue Architecture Analysis
- Uses `@primeuix/utils` for positioning (absolutePosition, relativePosition, nestedPosition)
- ConnectedOverlayScrollHandler manages scroll interactions
- Portal-based rendering with configurable appendTo targets
- Z-index management via centralized system

### Positioning Strategies Being Tested
1. **Body (Default)**: Standard PrimeVue behavior
2. **Self Container**: Renders within component (`appendTo="self"`)
3. **Transform Container**: Attached to transform container
4. **Canvas Element**: Attached to canvas wrapper

### Performance Metrics Tracked
- Positioning calculation time
- Repositioning frequency
- Success/failure rates per strategy
- Visual quality assessment (clipping, alignment)

## Technical Implementation

### Analytics System
- Real-time transform tracking (translate X/Y, scale)
- Overlay lifecycle monitoring
- Performance timing measurements
- Event logging with strategy correlation

### Testing Environment
- Interactive pan/zoom canvas
- Multiple component types for comprehensive testing
- Dynamic node creation for stress testing
- Strategy switching without app restart

## Findings and Solutions

*This section will be updated as research progresses*

### Strategy Effectiveness
- [ ] Document which strategies work best for different components
- [ ] Note performance characteristics
- [ ] Identify edge cases and failure modes

### Potential Solutions
- [ ] CSS-based coordinate transformation
- [ ] JavaScript positioning overrides
- [ ] Custom PrimeVue configuration
- [ ] Third-party positioning library integration

## Development Notes

### Key Files
- `src/stores/analytics.js` - Comprehensive metrics tracking
- `src/composables/useTransformCanvas.js` - Canvas interaction logic
- `src/components/TestNode.vue` - Component testing interface
- `src/App.vue` - Main playground with strategy controls

### Testing Approach
1. Load playground with default setup
2. Switch between positioning strategies
3. Test at various zoom levels (0.1x to 5x scale)
4. Interact with all component types
5. Monitor analytics for success/failure patterns
6. Export data for analysis

### Known Issues to Investigate
- [ ] Tooltip positioning with high zoom levels
- [ ] ContextMenu accuracy near viewport edges  
- [ ] DatePicker calendar positioning consistency
- [ ] Performance impact of frequent repositioning
- [ ] Cross-browser compatibility of solutions

This research aims to identify robust, performant solutions for overlay positioning in transform-based interfaces.

---

## Related Documentation

- `OVERLAY_ANALYSIS.md` - Comprehensive analysis of PrimeVue's overlay positioning system architecture
- `README.md` - Basic setup and usage instructions for the playground
- `tests/` - Unit tests for core functionality
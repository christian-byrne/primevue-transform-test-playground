# PrimeVue Overlay Transform Playground

A research tool for testing PrimeVue overlay component positioning in transform-based layouts. This playground helps identify and develop solutions for overlay positioning challenges when using CSS transforms for scale and translation.

## 🎯 Problem Statement

PrimeVue overlay components (Select, Popover, Tooltip, etc.) don't position correctly when their trigger elements are inside containers with CSS transforms. This is a critical issue for:

- Node-graph libraries (like ReactFlow)
- Zoom-able interfaces
- Flow-chart applications  
- Any UI requiring transform-based scaling/panning

## ✨ Features

### Interactive Transform Canvas
- **Pan & Zoom**: Mouse drag to pan, scroll wheel to zoom
- **Visual Grid**: Dot grid pattern for spatial reference  
- **Transform Controls**: Zoom in/out, reset, center view buttons
- **Real-time Metrics**: Live transform coordinates and scale values

### Component Testing
- **Multiple Component Types**: Select, Popover, Context Menu, AutoComplete, DatePicker, Tooltip
- **Strategy Switching**: Test different `appendTo` strategies on-the-fly
- **Dynamic Node Creation**: Add/remove test nodes during experiments
- **Component-specific Triggers**: Each component type has appropriate interaction patterns

### Comprehensive Analytics

#### Transform Metrics Panel
- Current position (X, Y coordinates)
- Current scale percentage
- Visible area dimensions
- Active overlay count and positioning statistics

#### Strategy Analysis Panel
- Success/failure rates per positioning strategy
- Performance metrics per approach
- Error tracking and reporting
- Comparative analysis across strategies

#### Real-time Event Log
- All user interactions logged with timestamps
- Overlay show/hide events
- Performance timing data
- Strategy switching and configuration changes

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   cd overlay-transform-playground
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Open Playground**
   Navigate to `http://localhost:3001`

## 🧪 Testing Strategies

The playground allows testing different `appendTo` strategies:

### 1. Body (Default)
- Renders overlays to document body
- Standard PrimeVue behavior
- **Issue**: Doesn't account for transform scaling/translation

### 2. Self Container  
- Renders overlays within the component itself
- Uses `appendTo="self"`
- **Issue**: May be clipped by transform container

### 3. Transform Container
- Renders overlays to the transform container
- Uses `appendTo=".transform-container"`
- **Issue**: Overlays get transformed with content

### 4. Canvas Element
- Renders overlays to the canvas wrapper
- Uses `appendTo=".transform-canvas"`
- **Potential**: Overlays outside transform but within viewport

## 📊 Key Metrics to Monitor

### Positioning Performance
- **Positioning Time**: How long each overlay takes to calculate position
- **Repositioning Events**: How often overlays need to recalculate
- **Success Rate**: Percentage of successful positioning attempts

### Visual Quality
- **Overlay Clipping**: Whether overlays are cut off by containers
- **Position Accuracy**: How well overlays align with their triggers
- **Scale Consistency**: Whether overlay sizes remain appropriate

### User Experience
- **Interaction Responsiveness**: How quickly overlays respond to triggers
- **Visual Continuity**: Whether overlays maintain visual connection to triggers
- **Accessibility**: Whether keyboard navigation and screen readers work

## 🔬 Experimental Approaches

The playground is designed to test various solutions:

### CSS-based Solutions
- Custom CSS transforms on overlay containers
- Viewport-relative positioning calculations
- CSS custom properties for dynamic positioning

### JavaScript Overrides
- Custom positioning functions that account for transforms
- Event listener modifications for scroll/resize handling
- Manual coordinate transformation calculations

### PrimeVue Configuration
- Pass-through props to override positioning logic
- Custom positioning hooks
- Component-level configuration overrides

### Third-party Integration
- Floating UI / Popper.js integration
- Custom positioning libraries
- Transform-aware positioning utilities

## 📁 Project Structure

```
overlay-transform-playground/
├── src/
│   ├── components/
│   │   ├── TestNode.vue          # Interactive test nodes
│   │   └── AnalyticsPanel.vue    # Reusable analytics display
│   ├── composables/
│   │   └── useTransformCanvas.js # Canvas pan/zoom logic
│   ├── stores/
│   │   └── analytics.js          # Analytics data management
│   ├── App.vue                   # Main playground interface
│   ├── main.js                   # Vue app setup
│   └── style.css                 # Playground-specific styles
├── package.json                  # Dependencies and scripts
├── vite.config.js               # Vite configuration with PrimeVue aliases
└── README.md                    # This file
```

## 🛠️ Development Tips

### Adding New Test Scenarios
1. Create new test nodes with specific positioning challenges
2. Add new component types to `TestNode.vue`
3. Implement custom triggers and interaction patterns

### Implementing New Strategies
1. Add strategy option to the dropdown in `App.vue`
2. Update `appendTarget` computation in `TestNode.vue`
3. Add strategy-specific logic and metrics tracking

### Custom Analytics
1. Add new metrics to `analytics.js` store
2. Create visualization components for complex data
3. Export analytics data for external analysis

## 🎯 Research Goals

The primary research objectives:

1. **Identify Optimal Strategy**: Find the best approach for each component type
2. **Performance Benchmarking**: Measure performance impact of different solutions
3. **Edge Case Discovery**: Identify scenarios where overlays break or behave unexpectedly
4. **User Experience Validation**: Ensure solutions maintain good UX across different scales/positions
5. **Cross-browser Compatibility**: Test solutions across different browsers and devices

## 📝 Contributing to Analysis

This playground generates valuable data for improving overlay positioning. Consider:

1. **Export Data**: Use the export button to save analytics for analysis
2. **Document Findings**: Add notes about successful strategies to `OVERLAY_POSITIONING_ANALYSIS.md`
3. **Share Edge Cases**: Report unusual behaviors or positioning failures
4. **Performance Insights**: Note performance characteristics of different approaches

## 📋 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation & Setup

```bash
# Clone or download this repository
git clone <repository-url>
cd overlay-transform-playground

# Install dependencies
npm install

# Start development server
npm run dev

# Open playground
# Navigate to http://localhost:3001
```

### Basic Usage

1. **Interact with Test Nodes**: Click nodes to trigger overlays
2. **Switch Strategies**: Use dropdown to test different positioning approaches  
3. **Pan & Zoom**: Mouse drag to pan, scroll wheel to zoom
4. **Monitor Analytics**: Watch metrics in side panels for performance data
5. **Export Results**: Use export button to save findings

## 🧪 Research Areas

See `CLAUDE.md` for detailed research context, methodology, and findings.

## 📁 Project Structure

```
src/
├── components/           # Vue components
├── composables/         # Reusable logic  
├── stores/             # Pinia stores
└── App.vue             # Main interface
```

## 🤝 Contributing

This is a research tool. Contributions welcome for:
- New positioning strategies
- Additional test scenarios  
- Performance improvements
- Documentation of findings

## 📄 License

MIT License - See LICENSE file for details
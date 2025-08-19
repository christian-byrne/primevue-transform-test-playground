# PrimeVue Transform Playground

Interactive testing environment for [PrimeVue](https://primevue.org/) overlay positioning in transform-based layouts.

> **Credits**: This project builds upon the excellent work of the [PrimeVue team](https://github.com/primefaces/primevue) and PrimeTek. PrimeVue is a comprehensive Vue UI component library with 80+ components.

## 🎯 Problem

PrimeVue overlays (dropdowns, popovers, tooltips) don't position correctly inside CSS-transformed containers. This affects:
- Node-graph libraries (ReactFlow-style)  
- Zoom-able interfaces
- Transform-based UIs

## ✨ Features

- **Interactive Canvas**: Pan/zoom testing environment  
- **6 Component Types**: Select, Popover, ContextMenu, AutoComplete, DatePicker, Tooltip
- **4 Positioning Strategies**: Test different `appendTo` approaches
- **Real-time Analytics**: Performance metrics and event logging
- **Strategy Comparison**: Visual feedback on positioning success/failure

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server  
npm run dev

# Run tests
npm test
```

## 🧪 Usage

1. **Pan/Zoom**: Drag canvas, scroll to zoom
2. **Test Components**: Click nodes to trigger overlays  
3. **Switch Strategies**: Use dropdown to test positioning approaches
4. **Monitor Metrics**: Watch analytics panels for performance data
5. **Export Results**: Save findings for analysis

## 📊 Current Findings

- ✅ **Self Strategy** (`appendTo="self"`) works best for transform compatibility
- ⚠️ **Z-index issues** need CSS solutions
- 📈 **Performance** varies by component type and zoom level

See `CLAUDE.md` for detailed research methodology and findings.

## 🤝 Contributing

Contributions welcome! Focus areas:
- New positioning strategies
- Performance optimizations  
- Cross-browser testing
- Documentation improvements

## 📄 License

MIT License - See [LICENSE](./LICENSE)

---

**Acknowledgments**: Thanks to the PrimeVue maintainers for creating such a comprehensive and well-architected component library.
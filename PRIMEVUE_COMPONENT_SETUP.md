# PrimeVue Component Setup Guide

This document explains the correct way to set up PrimeVue components that were initially broken in our playground.

## 🔧 What We Fixed

### 1. **Tooltip Component** ✅

**Problem**: Tooltip wasn't working at all (transform-unrelated)

**Root Cause**: Tooltip is a **directive**, not a component. It needs to be registered globally.

**Solution**:
```javascript
// main.js
import Tooltip from 'primevue/tooltip'
app.directive('tooltip', Tooltip)
```

**Usage**:
```vue
<!-- WRONG: Using as component -->
<Tooltip>...</Tooltip>

<!-- CORRECT: Using as directive -->
<Button v-tooltip="'Tooltip text'" />

<!-- ADVANCED: With configuration -->
<Button v-tooltip="{ value: 'Text', pt: { root: { style: 'z-index: 9999;' } } }" />
```

**Key Learning**: Tooltip must be registered as a directive, not imported as a component.

### 2. **Popover Component** ✅ 

**Problem**: Wasn't triggering properly

**Root Cause**: Missing proper click handler to show/hide the popover

**What Changed**: 
- The popover itself was set up correctly
- The issue was likely in the click handling logic
- Now properly triggers with `popoverRef.value.toggle(e)` in the click handler

**Correct Setup**:
```vue
<template>
  <Popover ref="popoverRef" :appendTo="appendTarget">
    <template #default>
      <div>Popover content</div>
    </template>
  </Popover>
</template>

<script>
function handleClick(e) {
  if (props.componentType === 'popover' && popoverRef.value) {
    popoverRef.value.toggle(e)  // This triggers the popover
  }
}
</script>
```

### 3. **Context Menu Component** ❌ (Still Broken)

**Problem**: Right-click shows browser context menu instead of PrimeVue context menu

**Current Issue**: The `@contextmenu` event isn't properly preventing the default browser behavior.

**What Should Work**:
```vue
<template>
  <!-- Context Menu Component -->
  <ContextMenu 
    ref="contextMenuRef"
    :model="contextMenuItems"
    :appendTo="appendTarget"
  />
  
  <!-- Trigger Element -->
  <Button 
    label="Right-click for Menu"
    @contextmenu="showContextMenu"
  />
</template>

<script>
function showContextMenu(e) {
  e.preventDefault()  // Prevent browser context menu
  if (contextMenuRef.value) {
    contextMenuRef.value.show(e)  // Show PrimeVue context menu
  }
}
</script>
```

**Why It's Still Broken**: Need to investigate if:
1. Event handler isn't being called
2. `e.preventDefault()` isn't working  
3. `contextMenuRef.value.show(e)` isn't functioning
4. Component setup is incorrect

## 🧪 Transform vs Setup Issues

### **Transform-Related** 🎯
- ✅ **Positioning accuracy** (solved with `appendTo="self"`)
- ✅ **Scale handling** (works with self strategy)
- ⚠️ **Z-index management** (manageable with CSS)

### **Setup-Related** 🔧  
- ✅ **Tooltip directive registration** (fixed)
- ✅ **Popover click handling** (fixed)
- ❌ **Context menu event binding** (still investigating)

## 📋 Checklist for PrimeVue Components

### **Before Blaming Transforms**:
1. ✅ Is the component imported correctly?
2. ✅ Is it registered globally if needed (directives)?
3. ✅ Are event handlers properly bound?
4. ✅ Are refs properly accessed?
5. ✅ Is the component model/data structure correct?

### **After Basic Setup Works**:
1. ✅ Test positioning with different `appendTo` strategies
2. ✅ Verify behavior at different zoom levels  
3. ✅ Check z-index conflicts
4. ✅ Monitor performance metrics

## 🎯 Key Learnings

### **Directive vs Component**
- **Tooltip**: Always a directive (`v-tooltip`)
- **Most others**: Components (`<Select>`, `<Popover>`, etc.)

### **Event Handling Patterns**
- **Popover**: Use `ref.toggle(e)` or `ref.show(e)`
- **Context Menu**: Requires `e.preventDefault()` + `ref.show(e)`
- **Overlays**: Listen for `@show` and `@hide` events

### **Transform Strategy**
- **Winner**: `appendTo="self"` works for most overlay positioning
- **Challenge**: Tooltip directive doesn't support `appendTo="self"`
- **Z-index**: Solvable with CSS overrides

## 🔍 Next Steps

1. **Fix Context Menu**: Debug why right-click prevention isn't working
2. **Tooltip Transform**: Find solution for tooltip positioning in transform containers  
3. **Document Edge Cases**: Any other transform-specific issues
4. **Performance Testing**: Measure impact of different strategies

## 💡 Pro Tips

1. **Always test components in isolation first** before assuming transform issues
2. **Check PrimeVue docs** for proper setup patterns
3. **Use browser DevTools** to verify event handlers are firing
4. **Test with `appendTo="body"` first**, then experiment with other strategies
5. **Register directives globally** in main.js, not per-component
# Widget Architecture - Neural OS

## Overview

HomeApp now features an interactive **OS Widget System** with live status updates and action handlers.

---

## Widget Architecture

### Core Concept
Widgets are data-driven, interactive cards that:
1. Display **live status** values (updated from localStorage/backend)
2. Trigger **actions** on click (open apps, show modals, toggle features)
3. Provide **visual feedback** (animations, hover states, click indicators)
4. Are **scalable** (easy to add new widgets)

---

## Widget Structure

Each widget has:

```javascript
{
  id: 'unique-id',              // Unique identifier
  icon: LucideIcon,             // Icon component
  title: 'Widget Title',        // Display title
  description: 'Short desc',    // Brief description
  status: 'Live value',         // Dynamic status (updated via state)
  statusColor: 'text-green-400',// Status indicator color
  color: 'from-cyan-to-blue',   // Gradient background
  action: () => {},             // Click handler function
}
```

---

## Current Widgets (6 Total)

### 1. AI Status
- **Icon:** Brain
- **Purpose:** Show LLM health and model name
- **Live Status:** Model name (e.g., "gpt-4o-mini")
- **Action:** Opens AI Assistant app
- **Data Source:** Backend API (mocked initially)

### 2. Quick Note
- **Icon:** StickyNote
- **Purpose:** Instant note creation
- **Live Status:** Total note count (e.g., "5 notes")
- **Action:** Opens Notes app in create mode
- **Data Source:** localStorage (neuralOS_notes)

### 3. Task Summary
- **Icon:** CheckSquare
- **Purpose:** Show pending tasks for today
- **Live Status:** Pending task count (e.g., "3 pending")
- **Action:** Opens Tasks app with today filter
- **Data Source:** localStorage (neuralOS_tasks)

### 4. Productivity
- **Icon:** TrendingUp
- **Purpose:** Display productivity analytics
- **Live Status:** Productivity score (e.g., "85%")
- **Action:** Shows analytics popup (mock)
- **Data Source:** Calculated from time + mock data

### 5. Voice Command
- **Icon:** Mic
- **Purpose:** Activate voice recognition
- **Live Status:** "Tap to speak" or "Listening..." (animated)
- **Action:** Toggles voice activation
- **Data Source:** Component state

### 6. System Status
- **Icon:** Activity
- **Purpose:** Show system health
- **Live Status:** "All systems OK"
- **Action:** Shows system metrics popup
- **Data Source:** Mock system data

---

## Widget State Management

### State Structure
```javascript
const [widgetStates, setWidgetStates] = useState({
  aiStatus: 'Online',      // AI model name or status
  taskCount: 0,            // Number of pending tasks
  noteCount: 0,            // Total notes
  productivity: 0,         // Productivity percentage
  voiceActive: false,      // Voice command state
});
```

### Live Updates (useEffect)
- **On Mount:** Fetches initial data from localStorage/backend
- **Interval (5s):** Updates task count, note count, productivity
- **Real-time:** Voice command state updates immediately

---

## Action Handlers

### Pattern
```javascript
const widgetActions = {
  widgetName: () => {
    playSound('notification');  // Audio feedback
    // Perform action (open app, show modal, etc.)
    openWindow('appId', { title: 'App Title', options: {} });
  },
};
```

### Available Actions
1. **aiStatus** → Opens Assistant app
2. **quickNote** → Opens Notes in create mode
3. **taskSummary** → Opens Tasks filtered to today
4. **productivity** → Shows analytics alert
5. **voiceCommand** → Toggles voice activation
6. **systemStatus** → Shows system metrics alert

---

## Visual Feedback

### Animations (Framer Motion)
- **Hover:** 3D rotation (rotateX: 5, rotateY: -5, translateZ: 20)
- **Click:** Scale down (scale: 0.98)
- **Mount:** Fade in with slide up (opacity: 0→1, y: 20→0)
- **Icon:** 360° rotation on hover

### Status Indicators
- **Colored Dot:** Matches status color (green, yellow, purple, etc.)
- **Pulse Animation:** For active states (e.g., voice listening)
- **Dynamic Text:** Shows live values

### Hover States
- **Border Glow:** Border color intensifies
- **Background Glow:** Gradient overlay appears
- **Click Indicator:** "Click to interact →" text appears

---

## Scalability

### Adding New Widgets

1. **Define Widget Data:**
```javascript
{
  id: 'new-widget',
  icon: IconComponent,
  title: 'Widget Title',
  description: 'Description',
  status: widgetStates.newValue,
  statusColor: 'text-color',
  color: 'gradient',
  action: widgetActions.newAction,
}
```

2. **Add State:**
```javascript
const [widgetStates, setWidgetStates] = useState({
  // ... existing states
  newValue: initialValue,
});
```

3. **Create Action Handler:**
```javascript
const widgetActions = {
  // ... existing actions
  newAction: () => {
    playSound('notification');
    // Your action logic
  },
};
```

4. **Update Data (if needed):**
```javascript
useEffect(() => {
  const updateNewValue = () => {
    // Fetch/calculate new value
    setWidgetStates(prev => ({ ...prev, newValue: value }));
  };
  updateNewValue();
  // Add to interval if needed
}, []);
```

---

## Integration with Window Manager

### Opening Apps
```javascript
openWindow(appId, options);
```

**Examples:**
```javascript
// Basic
openWindow('notes', { title: 'Notes' });

// With mode
openWindow('notes', { title: 'Quick Note', mode: 'create' });

// With filter
openWindow('tasks', { title: 'Today\'s Tasks', filter: 'today' });
```

### Audio Feedback
```javascript
playSound('windowOpen');   // App opened
playSound('notification'); // Action completed
playSound('aiMessage');    // AI response
```

---

## Data Sources

### LocalStorage
- **Tasks:** `neuralOS_tasks`
- **Notes:** `neuralOS_notes`

### Backend API (Future)
- **AI Health:** `GET /api/ai/models`
- **Analytics:** `GET /api/analytics`
- **System Status:** `GET /api/system/status`

### Mock Data
- **Productivity:** Calculated from time of day
- **System Status:** Static values (replace with actual metrics)

---

## Responsive Design

### Grid Layout
- **Mobile (sm):** 1 column
- **Tablet (md):** 2 columns
- **Desktop (lg):** 3 columns

### Widget Sizing
- **Min Height:** Auto (content-based)
- **Padding:** 6 (1.5rem)
- **Gap:** 6 (1.5rem)

---

## Performance Considerations

### Optimization
- **useEffect cleanup:** Clears intervals on unmount
- **State batching:** Updates multiple states together
- **Lazy loading:** Icons loaded on demand
- **Animation throttling:** Spring physics for smooth transitions

### Update Frequency
- **Fast (real-time):** Voice command state
- **Medium (5s):** Task count, note count, productivity
- **Slow (on-demand):** AI health, system status

---

## Future Enhancements

### Planned Features
- [ ] **Customizable Widgets:** Drag-and-drop to reorder
- [ ] **Widget Settings:** Toggle visibility, size, refresh rate
- [ ] **More Widgets:** Weather, Calendar, Quick Links
- [ ] **Backend Integration:** Real AI health, actual analytics
- [ ] **Widget Store:** Install community-created widgets

### Backend Integration
```javascript
// Replace mock with actual API calls
const fetchAIHealth = async () => {
  const response = await fetch('http://localhost:5000/api/ai/models');
  const data = await response.json();
  setWidgetStates(prev => ({
    ...prev,
    aiStatus: data.models[0].model,
  }));
};
```

---

## Usage Examples

### Click Widget
1. User clicks "Quick Note" widget
2. `playSound('windowOpen')` plays audio
3. `openWindow('notes', { mode: 'create' })` opens Notes app
4. Window appears with create mode active

### Live Updates
1. User creates a new task in Tasks app
2. Task saved to localStorage
3. After 5s, `updateTaskCount()` runs
4. "Task Summary" widget updates to show new count

### Voice Toggle
1. User clicks "Voice Command" widget
2. `playSound('aiMessage')` plays audio
3. `voiceActive` state toggles to `true`
4. Status changes to "Listening..." with pulse animation
5. Alert shows available voice commands

---

## Code Location

**File:** `src/components/apps/HomeApp.jsx`

**Key Sections:**
- **Lines 1-16:** Imports
- **Lines 18-30:** State initialization
- **Lines 32-88:** Live data updates (useEffect)
- **Lines 90-120:** Widget action handlers
- **Lines 122-186:** Widget definitions
- **Lines 188-280:** Widget grid rendering

---

## Testing Checklist

- [x] All widgets render correctly
- [x] Click handlers work for each widget
- [x] Live status updates every 5 seconds
- [x] Audio feedback plays on interactions
- [x] Animations are smooth (3D rotation, scale)
- [x] Status colors match widget states
- [x] Voice command toggles correctly
- [x] Apps open with correct parameters
- [x] No console errors
- [x] Responsive on mobile/tablet/desktop

---

## Summary

The HomeApp widget system provides:
✅ 6 interactive widgets with live data
✅ Action handlers for each widget
✅ Visual feedback (animations, colors, status)
✅ Integration with WindowManager & Audio
✅ Scalable architecture for adding more widgets
✅ Clean, maintainable code structure

**User Experience:**
- Click widgets to open apps or trigger actions
- See live updates without refreshing
- Get audio/visual feedback on interactions
- Enjoy smooth 3D animations

**Developer Experience:**
- Easy to add new widgets (4 steps)
- Data-driven configuration
- Centralized state management
- Clear separation of concerns

---

**Status:** ✅ Complete & Production Ready
**Last Updated:** December 15, 2025

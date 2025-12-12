# Neural OS - Developer Code Reference

## Quick Copy-Paste Code Snippets

### 1. Creating a New App Component

```jsx
// src/components/apps/NewApp.jsx
import React, { useState } from 'react';
import { YourIconHere } from 'lucide-react';

const NewApp = () => {
  const [data, setData] = useState([]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 mb-2">Your App Name</h1>
        <p className="text-cyan-300/60">Your app description here</p>
      </div>

      {/* Main Content */}
      <div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30">
        {/* Your content here */}
      </div>
    </div>
  );
};

export default NewApp;
```

### 2. Adding Your App to the Sidebar

```jsx
// In src/components/layout/Sidebar.jsx
import { YourIcon } from 'lucide-react';

const apps = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
  { id: 'notes', icon: FileText, label: 'Notes' },
  { id: 'assistant', icon: Sparkles, label: 'Assistant' },
  { id: 'newapp', icon: YourIcon, label: 'New App' }, // Add here
  { id: 'settings', icon: Settings, label: 'Settings' },
];
```

### 3. Register New App in Workspace

```jsx
// In src/components/layout/Workspace.jsx
import NewApp from '../apps/NewApp';

const renderApp = () => {
  switch (activeApp) {
    case 'home':
      return <HomeApp />;
    case 'tasks':
      return <TasksApp />;
    case 'notes':
      return <NotesApp />;
    case 'assistant':
      return <AssistantApp />;
    case 'newapp':
      return <NewApp />; // Add here
    case 'settings':
      return <SettingsApp />;
    default:
      return <HomeApp />;
  }
};
```

### 4. Glassmorphism Card Component

```jsx
<div className="p-6 rounded-xl bg-gradient-to-br from-slate-800/40 via-slate-900/60 to-slate-800/40 border border-cyan-400/30 hover:border-cyan-400/60 transition-all duration-300">
  {/* Content */}
</div>
```

### 5. Neon Button Component

```jsx
<button className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300">
  Button Text
</button>
```

### 6. Form Input Field

```jsx
<input
  type="text"
  placeholder="Enter text..."
  className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
/>
```

### 7. Toggle Switch

```jsx
<button
  onClick={() => setToggle(!toggle)}
  className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
    toggle
      ? 'bg-gradient-to-r from-cyan-400 to-blue-600'
      : 'bg-slate-700'
  }`}
>
  <div
    className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-all duration-300 ${
      toggle ? 'translate-x-6' : ''
    }`}
  ></div>
</button>
```

### 8. Stats Card

```jsx
<div className="p-4 rounded-lg bg-slate-800/30 border border-cyan-400/20">
  <div className="text-2xl font-bold text-cyan-400">42</div>
  <div className="text-cyan-300/60 text-sm">Label</div>
</div>
```

### 9. Icon Button with Hover

```jsx
<button className="p-2.5 rounded-xl bg-slate-800/30 hover:bg-slate-700/50 border border-cyan-400/20 hover:border-cyan-400/50 transition-all duration-300 group">
  <YourIcon size={20} className="text-cyan-400" />
  <div className="absolute inset-0 bg-cyan-400/10 rounded-xl opacity-0 group-hover:opacity-100 blur-lg transition-opacity duration-300 -z-10"></div>
</button>
```

### 10. Gradient Text

```jsx
<h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
  Gradient Text
</h1>
```

### 11. Message Bubble (Chat)

```jsx
<div className="flex justify-end">
  <div className="max-w-md px-4 py-3 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 font-medium rounded-br-none">
    Your message here
  </div>
</div>
```

### 12. Notification Badge

```jsx
<button className="relative">
  <Bell size={20} className="text-cyan-400" />
  <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
</button>
```

### 13. Grid Layout (2-3 columns)

```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {items.map((item) => (
    <div key={item.id} className="p-4 rounded-lg bg-slate-800/30 border border-cyan-400/20">
      {/* Item content */}
    </div>
  ))}
</div>
```

### 14. Dropdown Select

```jsx
<select className="bg-slate-800/50 border border-cyan-400/30 text-cyan-300 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-400/80 transition-all duration-300">
  <option value="option1">Option 1</option>
  <option value="option2">Option 2</option>
</select>
```

### 15. Section Header with Icon

```jsx
<h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
  <YourIcon size={20} />
  Section Title
</h2>
```

## TailwindCSS Utility Classes Reference

### Colors
```
text-cyan-300          - Cyan text
text-cyan-400          - Bright cyan text
bg-slate-800/30        - Dark background with 30% opacity
border-cyan-400/20     - Cyan border with 20% opacity
```

### Spacing
```
p-6                    - Padding all sides (1.5rem)
px-4 py-3              - Horizontal padding 4, vertical 3
gap-4                  - Gap between flex/grid items
mb-2                   - Margin bottom
```

### Sizing
```
w-full                 - Width 100%
h-8                    - Height 2rem
max-w-md               - Maximum width medium
```

### Flex & Grid
```
flex flex-col          - Flex column layout
items-center           - Align items to center
justify-between        - Space between items
grid grid-cols-3 gap-4 - 3 column grid with gap
```

### Effects
```
rounded-lg             - Border radius
shadow-lg              - Large shadow
opacity-0              - Transparent
blur-xl                - Blur effect
```

### Transitions
```
transition-all duration-300  - All properties, 300ms
hover:bg-slate-700/50       - Hover background
focus:outline-none          - Remove focus outline
```

## Common Animation Classes

```jsx
animate-pulse          - Pulse animation
animate-glow           - Custom glow animation
hover:animate-none     - Remove animation on hover
```

## Example: Complete Form Component

```jsx
import React, { useState } from 'react';
import { Send } from 'lucide-react';

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-cyan-300 mb-2">Contact Us</h1>
        <p className="text-cyan-300/60">Get in touch with us</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-cyan-300 font-medium mb-2">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your name"
            className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 transition-all duration-300"
          />
        </div>

        <div>
          <label className="block text-cyan-300 font-medium mb-2">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="your@email.com"
            className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 transition-all duration-300"
          />
        </div>

        <div>
          <label className="block text-cyan-300 font-medium mb-2">Message</label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Your message..."
            rows={5}
            className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 transition-all duration-300 resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <Send size={18} />
          Send Message
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
```

## Lucide React Icons Reference

Popular icons already used:
- `Home` - Home icon
- `CheckSquare` - Tasks/checklist
- `FileText` - Notes
- `Sparkles` - AI/Magic
- `Settings` - Settings
- `Bell` - Notifications
- `Mic` - Microphone
- `Send` - Send message
- `Plus` - Add/Create
- `Trash2` - Delete
- `Eye` - View
- `Zap` - Lightning/Power

Browse more at: https://lucide.dev

---

**Happy Coding! 🚀**

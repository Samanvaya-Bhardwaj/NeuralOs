import './App.css';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import Workspace from './components/layout/Workspace';
import { WindowManagerProvider } from './context/WindowManagerContext';

function App() {
  return (
    <WindowManagerProvider>
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        <Sidebar />
        <TopBar />
        <Workspace />
      </div>
    </WindowManagerProvider>
  );
}

export default App;

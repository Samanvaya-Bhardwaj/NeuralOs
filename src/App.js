import './App.css';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import Workspace from './components/layout/Workspace';
import AuthPage from './components/auth/AuthPage';
import { WindowManagerProvider } from './context/WindowManagerContext';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 mb-4 shadow-lg shadow-cyan-500/50">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <p className="text-cyan-300/60">Loading Neural OS...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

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

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

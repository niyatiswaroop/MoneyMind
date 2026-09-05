import { Sidebar } from './components/layout/Sidebar.jsx';
import { NameGateModal } from './components/layout/NameGateModal.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { useAuth } from './context/AuthContext.jsx';

export default function App() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      {user && <Sidebar />}
      <main className="app-main">
        <AppRoutes />
      </main>
      {user && !user.name && <NameGateModal />}
    </div>
  );
}

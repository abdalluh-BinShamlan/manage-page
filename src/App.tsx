import { CustomerDashboard } from './components/CustomerDashboard';
import { LoginView } from './components/LoginView';
import { ManagerDashboard } from './components/ManagerDashboard';
import { SellerDashboard } from './components/SellerDashboard';
import { StoreProvider, useStore } from './context/StoreContext';

function PortalRouter() {
  const { session } = useStore();

  if (!session) {
    return <LoginView />;
  }

  switch (session.role) {
    case 'manager':
      return <ManagerDashboard />;
    case 'seller':
      return <SellerDashboard />;
    case 'customer':
      return <CustomerDashboard />;
  }
}

export default function App() {
  return (
    <StoreProvider>
      <PortalRouter />
    </StoreProvider>
  );
}

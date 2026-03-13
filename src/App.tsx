import { useEffect, useState } from 'react';
import { PrimeReactProvider } from 'primereact/api';
import { LoginPage } from './components/LoginPage';
import { DashboardLayout } from './components/DashboardLayout';
import { authService } from './services/authService';
import type { User } from './services/authService';

// Inject PrimeReact theme and icons from CDN
function usePrimeReactTheme() {
  useEffect(() => {
    const links = [
      {
        id: 'primereact-theme',
        href: 'https://cdn.jsdelivr.net/npm/primereact@10.9.7/resources/themes/lara-dark-cyan/theme.css',
      },
      {
        id: 'primereact-core',
        href: 'https://cdn.jsdelivr.net/npm/primereact@10.9.7/resources/primereact.min.css',
      },
      {
        id: 'primeicons',
        href: 'https://cdn.jsdelivr.net/npm/primeicons@7.0.0/primeicons.css',
      },
    ];

    links.forEach(({ id, href }) => {
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
      }
    });
  }, []);
}

export default function App() {
  usePrimeReactTheme();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    authService.isAuthenticated()
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const session = authService.getCurrentSession();
    return session ? session.user : null;
  });

  const handleLoginSuccess = () => {
    const session = authService.getCurrentSession();
    if (session) {
      setCurrentUser(session.user);
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  return (
    <PrimeReactProvider value={{ unstyled: false }}>
      {isAuthenticated && currentUser ? (
        <DashboardLayout user={currentUser} onLogout={handleLogout} />
      ) : (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      )}
    </PrimeReactProvider>
  );
}

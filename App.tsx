import React, { useState, useEffect, useCallback } from 'react';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import { authService } from './services/authService';
import type { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const handleLogin = useCallback(async (email: string) => {
    const loggedInUser = await authService.login(email);
    setUser(loggedInUser);
  }, []);

  const handleLogout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return user ? <HomePage user={user} onLogout={handleLogout} /> : <LandingPage onLogin={handleLogin} />;
};

export default App;

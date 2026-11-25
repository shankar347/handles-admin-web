import { useState } from 'react';
import { setToken } from './services/apiClient';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

const App = () => {
  const [authenticated, setAuthenticated] = useState(
    () => Boolean(localStorage.getItem('handles_admin_token')),
  );

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              authenticated ? (
                <Navigate to="/" replace />
              ) : (
                <LoginPage onLogin={() => setAuthenticated(true)} />
              )
            }
          />
          <Route
            path="/"
            element={
              authenticated ? (
                <DashboardPage
                  onLogout={() => {
                    setToken('');
                    setAuthenticated(false);
                  }}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="*" element={<Navigate to={authenticated ? '/' : '/login'} replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;

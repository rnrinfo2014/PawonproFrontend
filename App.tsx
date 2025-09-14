import React, { useState, useEffect } from 'react';
import AdminLayout from './layouts/AdminLayout';
import Login from './views/Login';
import { API_BASE_URL } from './config';
import { UserData } from './types';
import apiClient from './apiClient';

const App: React.FC = () => {
  const [darkTheme, setDarkTheme] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('accessToken') !== null;
  });

  const [user, setUser] = useState<UserData | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    if (darkTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkTheme]);
  
  useEffect(() => {
    const fetchUser = async () => {
      if (isAuthenticated) {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          handleLogout();
          return;
        }
        try {
          setIsLoadingUser(true);
          const response = await apiClient('/users/me');
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            // Non-401 errors are handled here. 401 is handled by apiClient.
            handleLogout();
          }
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          handleLogout();
        } finally {
            setIsLoadingUser(false);
        }
      } else {
        setUser(null);
        setIsLoadingUser(false);
      }
    };
    fetchUser();
  }, [isAuthenticated]);

  const toggleTheme = () => {
    setDarkTheme(prevTheme => !prevTheme);
  };

  const handleLogin = async (username: string, password: string): Promise<boolean> => {
    const formData = new URLSearchParams();
    formData.append('grant_type', 'password');
    formData.append('username', username);
    formData.append('password', password);
    formData.append('scope', '');
    formData.append('client_id', 'string');
    formData.append('client_secret', ''); // It's safer to send an empty string if secret is not public

    try {
      const response = await fetch(`${API_BASE_URL}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'accept': 'application/json',
        },
        body: formData.toString(),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.access_token) {
          localStorage.setItem('accessToken', data.access_token);
          setIsAuthenticated(true);
          return true;
        }
        return false;
      } else {
        console.error('Login failed with status:', response.status);
        return false;
      }
    } catch (error) {
      console.error('An error occurred during login:', error);
      return false;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (!isAuthenticated) {
    return <Login handleLogin={handleLogin} />;
  }
  
  if (isLoadingUser) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-lightPrimary dark:bg-navy-900">
            <div className="text-xl font-bold text-navy-700 dark:text-white">Loading Profile...</div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-lightPrimary dark:bg-navy-900 transition-colors duration-200">
      <AdminLayout isDarkTheme={darkTheme} toggleTheme={toggleTheme} handleLogout={handleLogout} user={user} />
    </div>
  );
};

export default App;

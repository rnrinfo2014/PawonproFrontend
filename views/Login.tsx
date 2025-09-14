
import React, { useState } from 'react';
import { MoonIcon, SunIcon } from '../constants/icons';

interface LoginProps {
  handleLogin: (email: string, password: string) => Promise<boolean>;
}

const Login: React.FC<LoginProps> = ({ handleLogin }) => {
  const [username, setUsername] = useState('rnrinfo');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    if(isDark) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
    setIsDark(!isDark);
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const success = await handleLogin(username, password);
    if (!success) {
      setError('Invalid username or password. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-lightPrimary dark:bg-navy-900 transition-colors duration-200">
      <div className="absolute top-4 right-4">
        <button onClick={toggleTheme} className="p-2 rounded-full bg-white dark:bg-navy-700 hover:bg-gray-100 dark:hover:bg-navy-600 transition-colors">
            {isDark ? (
                <SunIcon className="h-6 w-6 text-yellow-400" />
            ) : (
                <MoonIcon className="h-6 w-6 text-navy-700" />
            )}
        </button>
      </div>
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-[20px] shadow-2xl dark:bg-navy-800 m-4">
        <div className="text-center">
            <h1 className="text-2xl font-bold text-navy-700 dark:text-white">
                HORIZON <span className="font-medium">UI</span>
            </h1>
          <h2 className="mt-6 text-3xl font-bold text-navy-700 dark:text-white">
            Sign In
          </h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Enter your username and password to sign in!
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={onSubmit}>
          <div>
            <label
              htmlFor="username"
              className="text-sm font-bold text-navy-700 dark:text-gray-300"
            >
              Username*
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="text-sm font-bold text-navy-700 dark:text-gray-300"
            >
              Password*
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 mt-2 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white"
            />
          </div>
          {error && (
            <p className="text-sm text-red-500 text-center animate-pulse">{error}</p>
          )}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 font-bold text-white bg-brand-500 rounded-xl hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 transition-all duration-300"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
           <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                <p>Hint: rnrinfo / admin</p>
           </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

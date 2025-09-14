
import React, { useState, useEffect, useRef } from 'react';
import { SearchIcon, MoonIcon, SunIcon, HamburgerIcon } from '../constants/icons';
import { UserData } from '../types';

interface NavbarProps {
  isDarkTheme: boolean;
  toggleTheme: () => void;
  handleLogout: () => void;
  toggleSidebar: () => void;
  activePage: string;
  user: UserData | null;
}

const Navbar: React.FC<NavbarProps> = ({ isDarkTheme, toggleTheme, handleLogout, toggleSidebar, activePage, user }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30">
        <div className="flex items-center justify-between p-4 h-20 bg-white/30 dark:bg-navy-800/30 backdrop-blur-xl shadow-md">
            <div className="flex items-center">
                <button 
                  onClick={toggleSidebar} 
                  className="xl:hidden mr-4 text-gray-600 dark:text-gray-300 hover:text-navy-700 dark:hover:text-white"
                  aria-label="Open sidebar"
                >
                    <HamburgerIcon className="h-6 w-6"/>
                </button>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pages / {activePage}</p>
                    <h2 className="text-3xl font-bold text-navy-700 dark:text-white capitalize">{activePage}</h2>
                </div>
            </div>

            <div className="flex items-center space-x-2 md:space-x-4 bg-white dark:bg-navy-700 p-2 rounded-full shadow-md">
                <div className="relative hidden md:flex items-center bg-lightPrimary dark:bg-navy-900 rounded-full px-3 py-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                    type="text"
                    placeholder="Search..."
                    className="bg-transparent focus:outline-none pl-8 pr-4 w-32 lg:w-48 text-navy-700 dark:text-white placeholder-gray-400"
                    />
                </div>
                
                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-navy-600 transition-colors">
                {isDarkTheme ? (
                    <SunIcon className="h-6 w-6 text-yellow-400" />
                ) : (
                    <MoonIcon className="h-6 w-6 text-navy-700" />
                )}
                </button>
                <div className="relative" ref={dropdownRef}>
                    <button onClick={() => setDropdownOpen(!dropdownOpen)} className="w-10 h-10 rounded-full bg-gray-200 block overflow-hidden">
                        <img src={`https://i.pravatar.cc/150?u=${user?.id || 'default'}`} alt="avatar" className="w-full h-full rounded-full object-cover" />
                    </button>
                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-navy-800 rounded-xl shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                            <div className="px-4 py-3">
                                <p className="text-sm font-semibold text-navy-700 dark:text-white">👋 Hey, {user?.username || 'User'}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email || 'user@example.com'}</p>
                            </div>
                            <div className="border-t border-gray-200 dark:border-navy-700"></div>
                            <button
                                onClick={() => {
                                    handleLogout();
                                    setDropdownOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-navy-700 transition-colors"
                            >
                                Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </header>
  );
};

export default Navbar;

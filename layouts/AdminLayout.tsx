
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Dashboard from '../views/Dashboard';
import Profile from '../views/Profile';
import CompanyDetails from '../views/CompanyDetails';
import GoldSilverRates from '../views/GoldSilverRates';
import GoldSilverRateAdmin from '../views/GoldSilverRateAdmin';
import UserManagement from '../views/UserManagement';
import Areas from '../views/Areas';
import JewellCondition from '../views/JewellCondition';
import JewellDesigns from '../views/JewellDesigns';
import JewellType from '../views/JewellType';
import JewellRates from '../views/JewellRates';
import Schemes from '../views/Schemes';
import AccountsMasters from '../views/AccountsMasters';
import Customers from '../views/Customers';
import CreatePledge from '../views/CreatePledge';

import { UserData } from '../types';
import { ToastProvider } from '../contexts/ToastContext';

interface AdminLayoutProps {
  isDarkTheme: boolean;
  toggleTheme: () => void;
  handleLogout: () => void;
  user: UserData | null;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ isDarkTheme, toggleTheme, handleLogout, user }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState('Dashboard');

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  return (
    <Router>
      <ToastProvider>
        <div className="flex h-screen overflow-hidden">
          <Sidebar 
            isOpen={sidebarOpen} 
            setIsOpen={setSidebarOpen} 
            setActivePage={setActivePage} 
            user={user}
          />
          <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden">
            <Navbar
              isDarkTheme={isDarkTheme}
              toggleTheme={toggleTheme}
              handleLogout={handleLogout}
              toggleSidebar={toggleSidebar}
              activePage={activePage}
              user={user}
            />
            <main className="p-6 flex-1 bg-lightPrimary dark:bg-navy-900">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile user={user} />} />
                <Route path="/company-details" element={<CompanyDetails user={user} handleLogout={handleLogout} />} />
                <Route path="/gold-silver-rates" element={<GoldSilverRates />} />

                {/* Admin Routes */}
                {user?.role === 'admin' && (
                  <>
                    <Route path="/admin/gold-silver-rates" element={<GoldSilverRateAdmin user={user} />} />
                    <Route path="/admin/users" element={<UserManagement user={user} />} />
                    <Route path="/admin/accounts" element={<AccountsMasters user={user} />} />
                    <Route path="/admin/areas" element={<Areas user={user} />} />
                    <Route path="/admin/customers" element={<Customers user={user} />} />
                    <Route path="/admin/jewell-conditions" element={<JewellCondition user={user} />} />
                    <Route path="/admin/jewell-designs" element={<JewellDesigns user={user} />} />
                    <Route path="/admin/jewell-types" element={<JewellType user={user} />} />
                    <Route path="/admin/jewell-rates" element={<JewellRates user={user} />} />
                    <Route path="/admin/schemes" element={<Schemes user={user} />} />
                    <Route path="/pledge/create" element={<CreatePledge user={user} />} />
                  </>
                )}
                
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </ToastProvider>
    </Router>
  );
};

export default AdminLayout;

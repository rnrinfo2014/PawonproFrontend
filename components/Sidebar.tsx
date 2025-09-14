
import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { HomeIcon, PersonIcon, DocumentIcon, BuildingIcon, SettingsIcon, CartIcon, DownArrowIcon } from '../constants/icons';
import { UserData } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setActivePage: (page: string) => void;
  user: UserData | null;
}

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  isSubItem?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label, onClick, isSubItem = false }) => {
    const location = useLocation();
    const isActive = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to));
  
    return (
      <li>
        <NavLink
          to={to}
          onClick={onClick}
          className={`flex items-center p-3 my-1 rounded-lg transition-colors duration-200 ${
            isActive
              ? 'bg-brand-500 text-white shadow-md'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-navy-700'
          } ${isSubItem ? 'pl-12' : ''}`}
        >
          {!isSubItem && <span className="mr-4">{icon}</span>}
          <span className="font-medium">{label}</span>
        </NavLink>
      </li>
    );
};

interface DropdownNavItemProps {
    label: string;
    icon: React.ReactNode;
    basePath: string;
    children: { to: string; label: string }[];
    onClick: (label: string) => void;
}

const DropdownNavItem: React.FC<DropdownNavItemProps> = ({ label, icon, basePath, children, onClick }) => {
    const location = useLocation();
    const isParentActive = location.pathname.startsWith(basePath);
    const [isOpen, setIsOpen] = useState(isParentActive);

    useEffect(() => {
        if (isParentActive) {
            setIsOpen(true);
        }
    }, [isParentActive, location.pathname]);

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    return (
        <li>
            <button
                onClick={handleToggle}
                className={`flex items-center justify-between w-full p-3 my-1 rounded-lg transition-colors duration-200 ${
                    isParentActive && !isOpen
                    ? 'bg-brand-50 text-brand-500 dark:bg-navy-700 dark:text-brand-300'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-navy-700'
                }`}
            >
                <div className="flex items-center">
                    <span className="mr-4">{icon}</span>
                    <span className="font-medium">{label}</span>
                </div>
                <DownArrowIcon className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <ul className="pl-4 border-l-2 border-gray-100 dark:border-navy-700 ml-5">
                    {children.map(child => (
                        <NavItem
                            key={child.to}
                            to={child.to}
                            icon={<></>} 
                            label={child.label}
                            onClick={() => onClick(child.label)}
                            isSubItem
                        />
                    ))}
                </ul>
            )}
        </li>
    );
};


const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, setActivePage, user }) => {
    const handleItemClick = (page: string) => {
        setActivePage(page);
        if (window.innerWidth < 1280) { // xl breakpoint
            setIsOpen(false);
        }
    };

    const adminMenus = [
        {
            label: 'Pledge Management',
            icon: <CartIcon className="h-5 w-5" />,
            basePath: '/pledge',
            children: [
                { to: '/pledge/create', label: 'Create Pledge' },
            ],
        },
        {
            label: 'Masters',
            icon: <DocumentIcon className="h-5 w-5" />,
            basePath: '/admin/m', // Using a unique prefix to avoid clashes
            children: [
                { to: '/admin/accounts', label: 'Accounts Masters' },
                { to: '/admin/areas', label: 'Areas' },
                { to: '/admin/customers', label: 'Customers' },
            ],
        },
        {
            label: 'Jewellery Settings',
            icon: <SettingsIcon className="h-5 w-5" />,
            basePath: '/admin/jewell',
            children: [
                 { to: '/admin/jewell-conditions', label: 'Jewell Conditions' },
                 { to: '/admin/jewell-designs', label: 'Jewell Designs' },
                 { to: '/admin/jewell-types', label: 'Jewell Types' },
                 { to: '/admin/jewell-rates', label: 'Jewell Rates' },
                 { to: '/admin/schemes', label: 'Schemes' },
            ]
        },
        {
            label: 'Rate Management',
            icon: <DocumentIcon className="h-5 w-5" />,
            basePath: '/admin/gold-silver-rates',
            children: [
                { to: '/admin/gold-silver-rates', label: 'Gold/Silver Admin' },
            ]
        },
        {
            label: 'Administration',
            icon: <PersonIcon className="h-5 w-5" />,
            basePath: '/admin/users',
            children: [
                { to: '/admin/users', label: 'User Management' },
            ]
        }
    ];
  
    return (
      <>
        <aside
          className={`absolute xl:relative z-40 w-64 h-full bg-white dark:bg-navy-800 shadow-xl transform transition-transform duration-300 ease-in-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          } xl:translate-x-0`}
        >
          <div className="p-6">
            <h1 className="text-2xl font-bold text-navy-700 dark:text-white text-center">
              PAWN <span className="font-medium">PRO</span>
            </h1>
          </div>
          <nav className="px-4">
            <ul className="space-y-1">
              <NavItem to="/dashboard" icon={<HomeIcon className="h-5 w-5" />} label="Dashboard" onClick={() => handleItemClick('Dashboard')} />
              <NavItem to="/profile" icon={<PersonIcon className="h-5 w-5" />} label="Profile" onClick={() => handleItemClick('Profile')} />
              <NavItem to="/company-details" icon={<BuildingIcon className="h-5 w-5" />} label="Company Details" onClick={() => handleItemClick('Company Details')} />
              <NavItem to="/gold-silver-rates" icon={<DocumentIcon className="h-5 w-5" />} label="Gold & Silver" onClick={() => handleItemClick('Gold & Silver Rates')} />

              {user?.role === 'admin' && (
                  <>
                    <div className="my-4 border-t border-gray-200 dark:border-navy-700"></div>
                    <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</p>
                    {adminMenus.map(menu => (
                        <DropdownNavItem
                            key={menu.label}
                            label={menu.label}
                            icon={menu.icon}
                            basePath={menu.basePath}
                            onClick={handleItemClick}
                        >
                            {menu.children}
                        </DropdownNavItem>
                    ))}
                  </>
              )}
            </ul>
          </nav>
        </aside>
        {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/30 z-30 xl:hidden"></div>}
      </>
    );
};
  
export default Sidebar;

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Sun, Moon, Menu, X, Shield, LogOut, User, 
  LayoutDashboard, Code2, Video, HelpCircle, Briefcase, Compass
} from 'lucide-react';

const Navbar = () => {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, role, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'CodeRoom', path: '/coderoom', icon: Code2 },
    { name: 'Mock Interview', path: '/mock-interview', icon: Video },
    { name: 'Roadmap', path: '/roadmap', icon: Compass },
    { name: 'Jobs', path: '/job-tracker', icon: Briefcase }
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'py-3 bg-white/85 dark:bg-brand-bgDark/85 backdrop-blur-md shadow-sm border-b border-brand-borderLight/40 dark:border-brand-borderDark/40' 
        : 'py-4 bg-white/70 dark:bg-brand-bgDark/70 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-md group-hover:scale-105 transition-transform">
            P
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">
            Prep<span className="text-brand-primary">Nexx</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center space-x-6">
          {navLinks.map((link) => {
            const isActive = pathname === link.path;
            return (
              <Link
                key={link.name}
                href={link.path}
                className={`font-sans text-sm font-semibold transition-colors hover:text-brand-primary ${
                  isActive 
                    ? 'text-brand-primary font-bold' 
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                pathname.startsWith('/admin')
                  ? 'bg-amber-500/10 border-amber-500 text-amber-500'
                  : 'border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              <Shield size={13} />
              <span>Admin Panel</span>
            </Link>
          )}
        </div>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center space-x-4">
          
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Profile CTA / Dropdown */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                {user.profilePicture ? (
                  <img 
                    src={user.profilePicture} 
                    alt={user.name || 'User'} 
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-brand-primary/10 text-brand-primary font-bold flex items-center justify-center text-xs">
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                )}
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 max-w-[120px] truncate">
                  {user.name || 'Account'}
                </span>
                {isAdmin && (
                  <span className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-500 rounded border border-amber-500/30">
                    Admin
                  </span>
                )}
              </button>

              {profileDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-1"
                  onMouseLeave={() => setProfileDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2.5 px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <LayoutDashboard size={14} className="text-gray-400" />
                    <span>Dashboard</span>
                  </Link>

                  <Link
                    href="/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2.5 px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <User size={14} className="text-gray-400" />
                    <span>Profile & Settings</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-4 py-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                    >
                      <Shield size={14} />
                      <span>Admin Management</span>
                    </Link>
                  )}

                  <div className="border-t border-gray-100 dark:border-gray-800 my-1"></div>

                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center space-x-2.5 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-left"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/signin"
                className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-primary px-4 py-2 transition"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="text-sm font-semibold text-white bg-brand-primary hover:bg-brand-primary/95 px-5 py-2.5 rounded-xl shadow-sm transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="lg:hidden flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-brand-bgDark border-b border-gray-200 dark:border-gray-800 shadow-xl py-5 px-6 flex flex-col space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-brand-primary py-1.5"
            >
              {link.name}
            </Link>
          ))}

          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-amber-600 dark:text-amber-400 py-1.5 flex items-center space-x-2"
            >
              <Shield size={16} />
              <span>Admin Dashboard</span>
            </Link>
          )}

          <hr className="border-gray-100 dark:border-gray-800 my-2" />

          {user ? (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-gray-500">Signed in as {user.name}</div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full py-2.5 text-center text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white rounded-xl"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-2 pt-1">
              <Link
                href="/signin"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center text-sm font-semibold border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 text-center text-sm font-semibold bg-brand-primary text-white rounded-xl shadow-sm"
              >
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

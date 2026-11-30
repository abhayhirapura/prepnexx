'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Video,
  Mic,
  Users,
  HelpCircle,
  Calculator,
  Building2,
  Code2,
  Trophy,
  Activity,
  FileText,
  FileEdit,
  Compass,
  Briefcase,
  Bot,
  User,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Search
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  // Hide sidebar on public landing page and auth pages
  const isPublicPage = pathname === '/' || pathname.startsWith('/signin') || pathname.startsWith('/signup') || pathname.startsWith('/u/');
  if (isPublicPage) {
    return null;
  }

  const sections = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'Interview Preparation',
      items: [
        { name: 'AI Mock Interview', href: '/mock-interview', icon: Video },
        { name: 'AI Voice & Video', href: '/voice-interview', icon: Mic },
        { name: 'Peer Connect', href: '/peer-connect', icon: Users },
        { name: 'Smart Question Bank', href: '/question-bank', icon: HelpCircle },
        { name: 'Aptitude Prep', href: '/aptitude', icon: Calculator },
        { name: 'Company Track', href: '/company-prep', icon: Building2 }
      ]
    },
    {
      title: 'Coding Practice',
      items: [
        { name: 'Code Room', href: '/coderoom', icon: Code2 },
        { name: 'Coding Contests', href: '/contests', icon: Trophy }
      ]
    },
    {
      title: 'Career & Learning Hub',
      items: [
        { name: 'Learning Hub', href: '/learning-hub', icon: BookOpen },
        { name: 'AI Job Finder', href: '/jobs', icon: Search },
        { name: 'Job Tracker', href: '/job-tracker', icon: Briefcase },
        { name: 'Resume Analyzer', href: '/resume-analyzer', icon: FileText },
        { name: 'Resume Builder', href: '/resume-builder', icon: FileEdit },
        { name: 'AI Roadmap', href: '/roadmap', icon: Compass },
        { name: 'AI Mentor', href: '/mentor', icon: Bot },
        { name: 'Dev Progress', href: '/developer-tracker', icon: Activity },
        { name: 'DSA Sheets', href: '/dsa-sheets', icon: Code2 }
      ]
    },
    {
      title: 'Account',
      items: [
        { name: 'My Profile', href: '/profile', icon: User },
        ...(isAdmin ? [{ name: 'Admin Dashboard', href: '/admin', icon: ShieldCheck }] : [])
      ]
    }
  ];

  return (
    <aside
      className={`relative z-20 hidden shrink-0 flex-col md:flex border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-52 lg:w-56'
      }`}
    >
      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-500 hover:text-brand-primary shadow-sm"
        aria-label="Toggle sidebar collapse"
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {section.title}
              </h3>
            )}
            <div className="space-y-1 mt-1">
              {section.items.map((item, iIdx) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={iIdx}
                    href={item.href}
                    title={collapsed ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                      isActive
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {!collapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

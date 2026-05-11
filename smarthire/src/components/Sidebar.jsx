import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Users, MessageSquareQuote, Mail } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/cv-analyzer', label: 'CV Analyzer', icon: FileSearch },
    { path: '/shortlisting', label: 'Auto Shortlisting', icon: Users },
    { path: '/interview-questions', label: 'Interview Qs', icon: MessageSquareQuote },
    { path: '/email-agent', label: 'Email Draft Agent', icon: Mail },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] fixed top-16 left-0 overflow-y-auto">
      <div className="py-6 px-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="absolute bottom-0 w-full p-4 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-400">Powered by<br/><span className="font-semibold text-gray-500">Google Gemini AI</span></p>
      </div>
    </aside>
  );
};

export default Sidebar;
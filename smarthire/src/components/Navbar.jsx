import React from 'react';
import { BrainCircuit } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 fixed w-full z-10 h-16 flex items-center justify-between px-6">
      <Link to="/" className="flex items-center gap-2 text-primary-600 hover:text-primary-700 transition-colors">
        <BrainCircuit className="w-8 h-8" />
        <span className="text-xl font-bold tracking-tight text-gray-900">Smart<span className="text-primary-600">Hire</span></span>
      </Link>
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-500 font-medium">HR Recruitment Agent</div>
      </div>
    </nav>
  );
};

export default Navbar;
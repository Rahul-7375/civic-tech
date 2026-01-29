
import React from 'react';

const Navigation = ({ activePage, onNavigate }) => {
  const navItems = [
    { page: 'FEED', icon: 'fa-solid fa-house-chimney', label: 'Feed', activeColor: 'text-indigo-600' },
    { page: 'REPORT', icon: 'fa-solid fa-circle-plus', label: 'Report', activeColor: 'text-emerald-500' },
    { page: 'PROFILE', icon: 'fa-solid fa-circle-user', label: 'Account', activeColor: 'text-violet-600' },
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass border border-white/40 py-3 px-6 flex justify-between items-center z-50 rounded-[2.5rem] shadow-2xl shadow-slate-300/40">
      {navItems.map((item) => {
        const isActive = activePage === item.page;
        return (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`relative group flex flex-col items-center justify-center p-2 transition-all duration-500`}
          >
            <div className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 ${
              isActive ? 'bg-white shadow-xl scale-110' : 'text-slate-400 group-hover:scale-105'
            }`}>
              <i className={`${item.icon} text-xl ${isActive ? item.activeColor : 'text-slate-300'}`}></i>
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] mt-1 transition-all ${
              isActive ? 'opacity-100 transform translate-y-0 text-slate-800' : 'opacity-0 transform -translate-y-2'
            }`}>
              {item.label}
            </span>
            {isActive && (
              <div className={`absolute -top-1 w-1 h-1 rounded-full ${item.activeColor.replace('text', 'bg')} animate-ping`}></div>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default Navigation;

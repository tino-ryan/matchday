// client/src/components/users/UserStats.jsx
import React from 'react';

export default function UserStats({ stats }) {
  return (
    <div className="flex flex-wrap gap-2">
      {stats.map((stat, i) => (
        <div 
          key={i} 
          className="bg-white rounded-lg px-3 py-2 shadow-md border-l-4 flex items-center gap-2 min-w-[90px] hover:shadow-lg transition-shadow" 
          style={{ borderLeftColor: stat.color }}
        >
          <span className="text-lg">{stat.icon}</span>
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase">{stat.label}</div>
            <div className="text-xl font-black" style={{ color: stat.color }}>
              {stat.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
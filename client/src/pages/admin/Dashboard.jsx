// src/pages/admin/Dashboard.jsx   ← REPLACE ENTIRE FILE
import React from 'react';
import { useAuth } from '@/context/AuthContext';

import CookieDebug from '@/components/CookieDebug';


export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="p-8">
      {/* Welcome */}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Users', value: '1,247', change: '+12%', color: '#16A34A' },
          { label: 'Active Bookings', value: '89', change: '+5%', color: '#FB923C' },
          { label: 'Total Facilities', value: '12', change: '0%', color: '#7C3AED' },
          { label: 'Events This Month', value: '24', change: '+8%', color: '#6e7aff' }
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border-t-4" style={{ borderTopColor: stat.color }}>
            <div className="flex justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">{stat.label}</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                {stat.change}
              </span>
            </div>
            <div className="text-4xl font-bold" style={{ color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="bg-gradient-to-r from-yellow-100 to-yellow-50 rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Items Requiring Attention</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { title: 'User Approvals', count: 3 },
            { title: 'Booking Conflicts', count: 2 },
            { title: 'Maintenance Requests', count: 7 }
          ].map((item, i) => (
            <div key={i} className="bg-white p-5 rounded-xl text-center shadow">
              <div className="text-3xl font-bold text-orange-500">{item.count}</div>
              <div className="text-sm text-gray-600 mt-1">{item.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
// client/src/components/layout/AdminNav.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, LayoutDashboard, Users, Calendar, Wrench, Bell, 
  BarChart3, Settings, HelpCircle, FileText, Menu, X, 
  ChevronDown, ChevronRight, UserPlus, UserCheck, Shield,
  MapPin, Clock, DollarSign, AlertCircle,
  Megaphone, TrendingUp, Download, Activity, ClipboardList,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const AdminNav = ({ activeSection, onNavigate, userName = "Admin" }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedSections, setExpandedSections] = useState(['users']);
  const [activeItem, setActiveItem] = useState(activeSection || 'dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadedTopItems, setLoadedTopItems] = useState([]);
  const [loadedSideItems, setLoadedSideItems] = useState([]);

  // Update active item when activeSection prop changes
  useEffect(() => {
    if (activeSection) {
      setActiveItem(activeSection);
      
      // Auto-expand parent section
      const parentSection = activeSection.split('-')[0];
      if (parentSection && !expandedSections.includes(parentSection)) {
        setExpandedSections(prev => [...prev, parentSection]);
      }
    }
  }, [activeSection]);

  // Navigation structure
  const navStructure = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      subsections: []
    },
    {
      id: 'users',
      label: 'User Management',
      icon: Users,
      badge: '3',
      subsections: [
        { id: 'users-view', label: 'View All Users', icon: Users },
        { id: 'users-staff', label: 'View Staff', icon: Shield },
        { id: 'users-residents', label: 'View Residents', icon: UserCheck },
        { id: 'users-add-staff', label: 'Add Staff', icon: UserPlus },
        { id: 'users-roles', label: 'Manage Roles', icon: Shield },
        { id: 'users-approval', label: 'Pending Approvals', icon: AlertCircle, badge: '3' }
      ]
    },
    {
      id: 'facilities',
      label: 'Facility Management',
      icon: MapPin,
      badge: null,
      subsections: [
        { id: 'facilities-view', label: 'View Facilities', icon: MapPin },
        { id: 'facilities-add', label: 'Add New Facility', icon: UserPlus },
        { id: 'facilities-hours', label: 'Operational Hours', icon: Clock },
        { id: 'facilities-pricing', label: 'Pricing & Capacity', icon: DollarSign }
      ]
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: Calendar,
      badge: '12',
      subsections: [
        { id: 'bookings-view', label: 'All Bookings', icon: Calendar },
        { id: 'bookings-pending', label: 'Pending Approval', icon: Clock, badge: '5' },
        { id: 'bookings-conflicts', label: 'Resolve Conflicts', icon: AlertCircle, badge: '2' },
        { id: 'bookings-manual', label: 'Manual Booking', icon: UserPlus }
      ]
    },
    {
      id: 'events',
      label: 'Events Management',
      icon: Activity,
      badge: null,
      subsections: [
        { id: 'events-view', label: 'View Events', icon: Calendar },
        { id: 'events-create', label: 'Create Event', icon: UserPlus },
        { id: 'events-attendance', label: 'Attendance Stats', icon: TrendingUp }
      ]
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: Wrench,
      badge: '7',
      subsections: [
        { id: 'maintenance-submit', label: 'Submit Request', icon: UserPlus },
        { id: 'maintenance-view', label: 'View Requests', icon: ClipboardList },
        { id: 'maintenance-history', label: 'History', icon: Clock },
        { id: 'maintenance-reports', label: 'Upload Reports', icon: FileText }
      ]
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: '5',
      subsections: [
        { id: 'notifications-send', label: 'Send Announcement', icon: Megaphone },
        { id: 'notifications-alerts', label: 'Maintenance Alerts', icon: Wrench },
        { id: 'notifications-events', label: 'Event Updates', icon: Calendar },
        { id: 'notifications-history', label: 'History', icon: Clock }
      ]
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: BarChart3,
      badge: null,
      subsections: [
        { id: 'reports-bookings', label: 'Booking Analytics', icon: TrendingUp },
        { id: 'reports-events', label: 'Event Analytics', icon: Activity },
        { id: 'reports-users', label: 'User Activity', icon: Users },
        { id: 'reports-revenue', label: 'Revenue Summary', icon: DollarSign },
        { id: 'reports-export', label: 'Export Reports', icon: Download }
      ]
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      badge: null,
      subsections: [
        { id: 'settings-profile', label: 'Profile Settings', icon: Users },
        { id: 'settings-system', label: 'System Settings', icon: Settings },
        { id: 'settings-categories', label: 'Categories', icon: FileText }
      ]
    },
    {
      id: 'support',
      label: 'Support',
      icon: HelpCircle,
      badge: null,
      subsections: [
        { id: 'support-docs', label: 'Help Docs', icon: FileText },
        { id: 'support-tickets', label: 'Ticket Center', icon: ClipboardList }
      ]
    }
  ];

  const topNavItems = navStructure.filter(item => item.badge);

  // Loading animations
  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
    
    topNavItems.forEach((_, index) => {
      setTimeout(() => {
        setLoadedTopItems(prev => [...prev, index]);
      }, 800 + (index * 150));
    });

    navStructure.forEach((_, index) => {
      setTimeout(() => {
        setLoadedSideItems(prev => [...prev, index]);
      }, 1000 + (index * 100));
    });
  }, []);

  const toggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    // Dispatch custom event so AdminLayout can listen
    window.dispatchEvent(new CustomEvent('sidebarToggle', { 
      detail: { isOpen: newState } 
    }));
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleItemClick = (itemId) => {
    setActiveItem(itemId);
    if (onNavigate) {
      onNavigate(itemId);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const filteredNav = searchQuery
    ? navStructure.map(section => ({
        ...section,
        subsections: section.subsections.filter(sub =>
          sub.label.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })).filter(section =>
        section.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        section.subsections.length > 0
      )
    : navStructure;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-[#16A34A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#FACC15] text-2xl font-bold" style={{ fontFamily: 'MyFont, sans-serif' }}>
            Loading MatchDay...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @font-face {
          font-family: 'MyFont';
          src: url('/fonts/Avega-Italic.otf') format('opentype');
        }
        
        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: translateY(-50px) scale(0.3);
          }
          50% {
            opacity: 1;
            transform: translateY(10px) scale(1.05);
          }
          70% {
            transform: translateY(-5px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes slideInLeft {
          0% {
            opacity: 0;
            transform: translateX(-100px);
          }
          60% {
            transform: translateX(10px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-bounce-in {
          animation: bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-slide-in {
          animation: slideInLeft 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .tooltip {
          position: absolute !important;
          visibility: hidden;
          opacity: 0;
          transition: opacity 0.3s, visibility 0.3s;
          z-index: 99999 !important;
          pointer-events: none;
        }

        .tooltip-trigger:hover .tooltip {
          visibility: visible !important;
          opacity: 1 !important;
        }

        .top-nav-tooltip {
          position: absolute;
          bottom: -45px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #1f2937;
          color: white;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.875rem;
          white-space: nowrap;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.3s, visibility 0.3s;
          z-index: 9999;
          pointer-events: none;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .top-nav-tooltip::before {
          content: '';
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-bottom: 6px solid #1f2937;
        }

        .top-nav-item:hover .top-nav-tooltip {
          opacity: 1;
          visibility: visible;
        }
      `}</style>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-72' : 'w-20'
        } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col fixed h-full z-40 shadow-lg overflow-visible`}
      >
        {/* Sidebar Header - Green banner that connects to top nav */}
        <div className="h-[72px] p-4 flex items-center justify-between bg-gradient-to-r from-[#16A34A] to-[#15803D]">
          {sidebarOpen && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md">
                <span className="text-lg font-bold text-[#16A34A]">M</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'MyFont, sans-serif' }}>
                  MatchDay
                </h2>
                <p className="text-xs text-green-100">Admin Panel</p>
              </div>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
        </div>

        {/* Search */}
        {sidebarOpen && (
          <div className="p-4 bg-gray-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search sections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-transparent transition-all"
              />
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto overflow-x-visible p-3 bg-gradient-to-b from-gray-50 to-white">
          <div className="space-y-1 overflow-visible">
            {filteredNav.map((section, index) => {
              const Icon = section.icon;
              const isExpanded = expandedSections.includes(section.id);
              const hasSubsections = section.subsections.length > 0;
              const isLoaded = loadedSideItems.includes(index);
              const isActive = activeItem === section.id || activeItem.startsWith(section.id + '-');

              return (
                <div 
                  key={section.id}
                  className={`${isLoaded ? 'animate-slide-in' : 'opacity-0'} overflow-visible relative`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="tooltip-trigger relative">
                    <button
                      onClick={() => {
                        if (sidebarOpen) {
                          // Sidebar open: toggle subsections or navigate
                          if (hasSubsections) {
                            toggleSection(section.id);
                          } else {
                            handleItemClick(section.id);
                          }
                        } else {
                          // Sidebar closed: always navigate to main section
                          handleItemClick(section.id);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group cursor-pointer ${
                        isActive && !hasSubsections
                          ? 'bg-gradient-to-r from-[#16A34A] to-[#15803D] text-white shadow-lg transform scale-105'
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-[#DCFCE7] hover:to-[#DCFCE7] hover:scale-105'
                      } ${!sidebarOpen ? 'hover:shadow-xl' : ''}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-5 h-5 flex-shrink-0 ${isActive && !hasSubsections ? 'animate-pulse' : ''} ${!sidebarOpen ? 'group-hover:scale-125 transition-transform' : ''}`} />
                        {sidebarOpen && (
                          <span className="text-sm font-medium">{section.label}</span>
                        )}
                      </div>
                      {sidebarOpen && (
                        <div className="flex items-center space-x-2">
                          {section.badge && (
                            <span className="bg-[#FB923C] text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md animate-pulse">
                              {section.badge}
                            </span>
                          )}
                          {hasSubsections && (
                            isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      )}
                    </button>
                    
                    {!sidebarOpen && (
                      <div className="tooltip absolute left-full ml-4 top-1/2 transform -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap z-[9999] shadow-xl pointer-events-none">
                        <div className="font-semibold">{section.label}</div>
                        {section.badge && (
                          <span className="ml-2 bg-[#FB923C] px-2 py-0.5 rounded-full text-xs">
                            {section.badge}
                          </span>
                        )}
                        <div className="text-xs text-gray-300 mt-1">Click to open</div>
                      </div>
                    )}
                  </div>

                  {/* Subsections */}
                  {sidebarOpen && hasSubsections && isExpanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#16A34A] pl-4">
                      {section.subsections.map((subsection) => {
                        const SubIcon = subsection.icon;
                        const isSubActive = activeItem === subsection.id;
                        
                        return (
                          <button
                            key={subsection.id}
                            onClick={() => handleItemClick(subsection.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                              isSubActive
                                ? 'bg-gradient-to-r from-[#DCFCE7] to-[#DCFCE7] text-[#16A34A] font-medium shadow-md transform scale-105'
                                : 'text-gray-600 hover:bg-gray-100 hover:scale-105'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <SubIcon className="w-4 h-4" />
                              <span>{subsection.label}</span>
                            </div>
                            {subsection.badge && (
                              <span className="bg-[#FB923C] text-white text-xs font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                                {subsection.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Top Navigation Bar - Fixed width regardless of sidebar state */}
      <header 
        className={`bg-gradient-to-r from-[#025036] to-[#16A34A] fixed top-0 z-30 shadow-xl h-[72px] ${
          sidebarOpen ? 'left-72' : 'left-20'
        } right-0 transition-all duration-300`}
      >
        <div className="px-6 h-full flex items-center justify-between">
          {/* Left - Logo (only show when sidebar is closed to avoid duplication) */}
          {!sidebarOpen && (
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-md">
                <span className="text-xl font-bold text-[#16A34A]">M</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'MyFont, sans-serif' }}>
                  MatchDay
                </h2>
              </div>
            </div>
          )}

          {/* Right - User Info & Actions */}
          <div className={`flex items-center space-x-6 ${sidebarOpen ? '' : 'ml-auto'}`}>
            {/* Priority Nav Items */}
            <div className="hidden lg:flex items-center gap-3">
              {topNavItems.map((item, index) => {
                const Icon = item.icon;
                const isLoaded = loadedTopItems.includes(index);
                const colors = {
                  users: '#ff6237',
                  bookings: '#ff7b54',
                  maintenance: '#FACC15',
                  notifications: '#6e7aff'
                };
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    className={`group flex items-center justify-center h-12 w-12 rounded-full font-bold overflow-visible transition-all duration-300 hover:w-48 hover:justify-start relative flex-shrink-0 shadow-lg hover:shadow-2xl ${
                      isLoaded ? 'animate-bounce-in' : 'opacity-0'
                    }`}
                    style={{
                      backgroundColor: colors[item.id] || '#16A34A',
                      animationDelay: `${index * 150}ms`
                    }}
                  >
                    <Icon className="w-5 h-5 text-white absolute left-1/2 -translate-x-1/2 group-hover:opacity-0 group-hover:left-4 transition-all duration-300" />
                    <span className="opacity-0 group-hover:opacity-100 absolute left-10 whitespace-nowrap transition-all duration-300 font-bold text-white text-sm">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full min-w-[22px] text-center shadow-md z-10">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* User Panel */}
            <div className="flex items-center space-x-3 border-l border-white/20 pl-6">
              <div className="text-right">
                <div className="text-sm font-bold text-white" style={{ fontFamily: 'MyFont, sans-serif' }}>
                  {userName}'s Panel
                </div>
                <div className="text-xs text-green-200">Administrator</div>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-[#FB923C] to-[#EA580C] rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white">
                {userName.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-all duration-300 group shadow-lg hover:shadow-xl"
            >
              <LogOut className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
              <span className="text-white font-medium text-sm">Logout</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default AdminNav;
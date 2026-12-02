import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  HeartHandshake,
  ClipboardCheck,
  UtensilsCrossed,
  GitFork,
  Truck,
  PackageCheck,
  History,
  Users,
  Building2,
  UserCheck,
  Tags,
  MapPin,
  BarChart3,
  Bell,
  LogOut,
  Menu,
  X,
  Home,
  Store,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import api from '../api/axios';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Donor', 'NGO', 'Volunteer'] },
    ],
  },
  {
    title: 'Transactions & Workflows',
    items: [
      { to: '/app/donate', label: 'Food Donation Form', icon: HeartHandshake, roles: ['Admin', 'Donor'] },
      { to: '/app/approvals', label: 'Donation Approval', icon: ClipboardCheck, roles: ['Admin'] },
      { to: '/app/request-food', label: 'Food Request Form', icon: UtensilsCrossed, roles: ['Admin', 'NGO'] },
      { to: '/app/allocations', label: 'Food Allocation', icon: GitFork, roles: ['Admin'] },
      { to: '/app/pickups', label: 'Pickup Management', icon: Truck, roles: ['Admin', 'Volunteer'] },
      { to: '/app/deliveries', label: 'Delivery Management', icon: PackageCheck, roles: ['Admin', 'Volunteer'] },
      { to: '/app/history', label: 'Donation History', icon: History, roles: ['Admin', 'Donor', 'NGO', 'Volunteer'] },
    ],
  },
  {
    title: 'Master Modules',
    items: [
      { to: '/app/masters/users', label: 'User Master', icon: Users, roles: ['Admin'] },
      { to: '/app/masters/donors', label: 'Donor Master', icon: Store, roles: ['Admin'] },
      { to: '/app/masters/ngos', label: 'NGO Master', icon: Building2, roles: ['Admin'] },
      { to: '/app/masters/volunteers', label: 'Volunteer Master', icon: UserCheck, roles: ['Admin', 'Volunteer'] },
      { to: '/app/masters/categories', label: 'Food Category Master', icon: Tags, roles: ['Admin'] },
      { to: '/app/masters/locations', label: 'Food Location Master', icon: MapPin, roles: ['Admin'] },
    ],
  },
  {
    title: 'Analytics & Reports',
    items: [
      { to: '/app/reports', label: 'Reports Center', icon: BarChart3, roles: ['Admin', 'Donor', 'NGO'] },
    ],
  },
];

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch {
      // ignore silent poll error
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E9E1]">
      <div className="px-5 py-4 border-b border-[#E2E9E1] flex items-center justify-between">
        <Link to="/" className="hover:opacity-90 transition">
          <BrandLogo />
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#4B6353] hover:bg-[#F4F6F0]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => item.roles.includes(user?.role));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title}>
              <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#6A8071]">
                {group.title}
              </p>
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                          isActive
                            ? 'bg-[#238636] text-white shadow-sm'
                            : 'text-[#314A39] hover:bg-[#E7F5EA] hover:text-[#1A6829]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-[#E2E9E1] bg-[#FAF9F5]">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#314A39] hover:bg-[#E7F5EA] hover:text-[#1A6829] transition mb-2"
        >
          <Home className="w-4 h-4" />
          Public Portal
        </Link>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E2E9E1]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#162B1D] truncate">{user?.name}</p>
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E7F5EA] text-[#1A6829]">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-lg text-[#4B6353] hover:text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 w-[268px] shrink-0 sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E2E9E1] px-4 sm:px-6 py-3 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E2E9E1] text-[#162B1D] hover:bg-[#F4F6F0]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#162B1D]">
                FoodLoop Control Center
              </h1>
              <p className="text-xs text-[#4B6353] hidden sm:block">
                Signed in as <span className="font-semibold text-[#238636]">{user?.role}</span> ·{' '}
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            <button
              onClick={() => {
                setNotifOpen((o) => !o);
                loadNotifications();
              }}
              className="relative p-2.5 rounded-xl border border-[#E2E9E1] bg-white hover:bg-[#F4F6F0] text-[#162B1D] transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#238636] text-white text-[10px] font-bold flex items-center justify-center shadow">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white border border-[#E2E9E1] rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E9E1] flex items-center justify-between bg-[#FAF9F5]">
                    <span className="font-bold text-sm text-[#162B1D]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs font-semibold text-[#238636] hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#EFF3EE]">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-[#4B6353]">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => !n.isRead && markRead(n._id)}
                          className={`p-3.5 cursor-pointer transition ${
                            n.isRead ? 'bg-white' : 'bg-[#F2FAF4] hover:bg-[#E7F5EA]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-[#162B1D]">{n.title}</p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#238636] shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-xs text-[#4B6353] mt-1">{n.message}</p>
                          <p className="text-[10px] text-[#7B8F81] mt-1.5">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

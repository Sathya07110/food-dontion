import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Utensils,
  Truck,
  Store,
  Building2,
  Clock,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card p-6 h-28 animate-pulse bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentDonations = (data?.recentDonations || []).filter(
    (d) =>
      !search ||
      d.foodName.toLowerCase().includes(search.toLowerCase()) ||
      d.donorName.toLowerCase().includes(search.toLowerCase()) ||
      d.donationId.toLowerCase().includes(search.toLowerCase())
  );

  const cards = [
    {
      label: 'Total Donations',
      value: stats.totalDonations ?? 0,
      sub: `${stats.pendingApprovals ?? 0} pending approval`,
      icon: Package,
      bg: 'bg-[#E7F5EA]',
      color: 'text-[#238636]',
    },
    {
      label: 'Available Food',
      value: `${stats.availableFoodQty ?? 0} kg`,
      sub: `${stats.availableFoodCount ?? 0} active listings · ~${stats.availableServings ?? 0} meals`,
      icon: Utensils,
      bg: 'bg-emerald-50',
      color: 'text-emerald-700',
    },
    {
      label: 'Food Distributed',
      value: `${stats.foodDistributedQty ?? 0} kg`,
      sub: `${stats.mealsDistributed ?? 0} meals delivered to NGOs`,
      icon: Truck,
      bg: 'bg-sky-50',
      color: 'text-sky-700',
    },
    {
      label: 'Total Donors',
      value: stats.totalDonors ?? 0,
      sub: 'Verified restaurants, hotels & donors',
      icon: Store,
      bg: 'bg-amber-50',
      color: 'text-amber-700',
    },
    {
      label: 'Registered NGOs',
      value: stats.registeredNGOs ?? 0,
      sub: `${stats.activeVolunteers ?? 0} active volunteers`,
      icon: Building2,
      bg: 'bg-indigo-50',
      color: 'text-indigo-700',
    },
    {
      label: 'Pending Requests',
      value: stats.pendingRequests ?? 0,
      sub: 'Awaiting admin allocation',
      icon: Clock,
      bg: 'bg-orange-50',
      color: 'text-orange-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card p-5 sm:p-6 bg-gradient-to-r from-[#238636] to-[#1A6829] text-white border-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C6EED0]">
            {user?.role} Dashboard
          </p>
          <h2 className="text-2xl font-extrabold mt-1">Welcome back, {user?.name}</h2>
          <p className="text-sm text-[#DCF5E2] mt-1">
            Monitor surplus food rescues, active NGO requests, and distribution impact in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {(user?.role === 'Admin' || user?.role === 'Donor') && (
            <Link
              to="/app/donate"
              className="px-4 py-2.5 rounded-xl bg-white text-[#1A6829] font-bold text-sm hover:bg-[#F2FAF4] transition inline-flex items-center gap-1.5"
            >
              + Donate Food
            </Link>
          )}
          {(user?.role === 'Admin' || user?.role === 'NGO') && (
            <Link
              to="/app/request-food"
              className="px-4 py-2.5 rounded-xl bg-white/15 text-white border border-white/25 font-bold text-sm hover:bg-white/25 transition inline-flex items-center gap-1.5"
            >
              Find & Request Food <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
          {user?.role === 'Volunteer' && (
            <Link
              to="/app/pickups"
              className="px-4 py-2.5 rounded-xl bg-white text-[#1A6829] font-bold text-sm hover:bg-[#F2FAF4] transition inline-flex items-center gap-1.5"
            >
              My Pickups <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4B6353]">
                  {c.label}
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#162B1D] mt-1.5">
                  {c.value}
                </p>
                <p className="text-xs text-[#6A8071] mt-1">{c.sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Monthly Donation Report Bar Chart */}
        <div className="lg:col-span-3 card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#162B1D]">Monthly Donation Report</h3>
              <p className="text-xs text-[#4B6353]">Quantity donated (kg) & people served across recent months</p>
            </div>
            <Link to="/app/reports" className="text-xs font-bold text-[#238636] hover:underline">
              Full Reports →
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyReport || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E1" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4B6353' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4B6353' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E9E1',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="quantity" name="Food Quantity (kg)" fill="#238636" radius={[6, 6, 0, 0]} />
                <Bar dataKey="peopleServed" name="People Served" fill="#86EFAC" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donation Status Chart */}
        <div className="lg:col-span-2 card p-5 sm:p-6">
          <h3 className="font-bold text-base text-[#162B1D]">Donation Status Chart</h3>
          <p className="text-xs text-[#4B6353] mb-3">Distribution by workflow state</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={(data?.statusChart || []).filter((s) => s.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {(data?.statusChart || [])
                    .filter((s) => s.value > 0)
                    .map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E9E1',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Donations Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-[#E2E9E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-[#162B1D]">Recent Donations</h3>
            <p className="text-xs text-[#4B6353]">Latest food contributions across the platform</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter recent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-2 w-52"
              />
            </div>
            <Link to="/app/history" className="btn-outline py-2">
              View All
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                <th className="px-4 py-3">Donation ID</th>
                <th className="px-4 py-3">Food Item</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Qty (Left)</th>
                <th className="px-4 py-3">Serves</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {recentDonations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#4B6353]">
                    No recent donations found.
                  </td>
                </tr>
              ) : (
                recentDonations.map((d) => (
                  <tr key={d._id} className="hover:bg-[#FAF9F5]/80 transition">
                    <td className="px-4 py-3 font-bold text-[#238636]">{d.donationId}</td>
                    <td className="px-4 py-3 font-semibold text-[#162B1D]">{d.foodName}</td>
                    <td className="px-4 py-3 text-[#4B6353]">{d.donorName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4F6F0] text-xs font-medium">
                        {d.foodCategory}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {d.quantity} {d.unit}{' '}
                      <span className="text-xs text-[#6A8071]">({d.remainingQuantity} left)</span>
                    </td>
                    <td className="px-4 py-3">{d.peopleServed}</td>
                    <td className="px-4 py-3 text-xs text-[#4B6353]">
                      {new Date(d.expiryDate).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} isExpired={d.isExpired} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

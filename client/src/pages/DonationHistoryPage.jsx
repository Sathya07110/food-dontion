import React, { useEffect, useState } from 'react';
import { History, Search, ArrowUpDown, Eye, X } from 'lucide-react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function DonationHistoryPage() {
  const [donations, setDonations] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/donations')
      .then((res) => setDonations(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = donations
    .filter((d) => {
      if (statusFilter === 'Expired') {
        return d.isExpired && d.status !== 'Completed' && d.status !== 'Rejected';
      }
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && d.foodCategory !== categoryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          d.donationId.toLowerCase().includes(q) ||
          d.foodName.toLowerCase().includes(q) ||
          d.donorName.toLowerCase().includes(q) ||
          d.pickupAddress.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'qty-desc') return b.quantity - a.quantity;
      if (sortBy === 'servings-desc') return b.peopleServed - a.peopleServed;
      return 0;
    });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
          <History className="w-6 h-6 text-[#238636]" />
          Donation History
        </h2>
        <p className="text-sm text-[#4B6353] mt-0.5">
          Search, filter, and sort all historical and active food donations.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="card p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ID, food, donor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Expired">Expired</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Categories</option>
          <option value="Veg">Veg</option>
          <option value="Non-Veg">Non-Veg</option>
          <option value="Fruits">Fruits</option>
          <option value="Bakery">Bakery</option>
          <option value="Packaged Food">Packaged Food</option>
        </select>
        <div className="relative flex items-center">
          <ArrowUpDown className="w-4 h-4 text-[#7B8F81] absolute left-3 pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field pl-9"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="qty-desc">Sort: Highest Quantity</option>
            <option value="servings-desc">Sort: Most People Served</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                <th className="px-4 py-3">Donation ID</th>
                <th className="px-4 py-3">Donor Name</th>
                <th className="px-4 py-3">Food Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">People Served</th>
                <th className="px-4 py-3">Expiry Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-[#4B6353]">
                    Loading history...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-[#4B6353]">
                    No matching donation records.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d._id} className="hover:bg-[#FAF9F5]">
                    <td className="px-4 py-3 font-bold text-[#238636]">{d.donationId}</td>
                    <td className="px-4 py-3">{d.donorName}</td>
                    <td className="px-4 py-3 font-semibold text-[#162B1D]">{d.foodName}</td>
                    <td className="px-4 py-3">{d.foodCategory}</td>
                    <td className="px-4 py-3">
                      {d.quantity} {d.unit} ({d.remainingQuantity} left)
                    </td>
                    <td className="px-4 py-3">{d.peopleServed}</td>
                    <td className="px-4 py-3 text-xs">
                      {new Date(d.expiryDate).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} isExpired={d.isExpired} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(d)}
                        className="p-1.5 rounded-lg border border-[#E2E9E1] hover:bg-[#E7F5EA] text-[#238636]"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-[#238636]">{selected.donationId}</p>
                <h3 className="text-lg font-extrabold text-[#162B1D]">{selected.foodName}</h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selected.foodImage && (
              <img
                src={selected.foodImage}
                alt={selected.foodName}
                className="w-full h-44 object-cover rounded-xl border border-[#E2E9E1]"
              />
            )}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF9F5]">
                <p className="text-[#4B6353]">Donor</p>
                <p className="font-bold mt-0.5">{selected.donorName}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F5]">
                <p className="text-[#4B6353]">Status</p>
                <div className="mt-0.5">
                  <StatusBadge status={selected.status} isExpired={selected.isExpired} />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F5]">
                <p className="text-[#4B6353]">Prepared</p>
                <p className="font-bold mt-0.5">
                  {new Date(selected.preparationDate).toLocaleString()}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F5]">
                <p className="text-[#4B6353]">Expires</p>
                <p className="font-bold mt-0.5">
                  {new Date(selected.expiryDate).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="text-xs space-y-1 text-[#314A39]">
              <p>
                <strong>Pickup Address:</strong> {selected.pickupAddress}
              </p>
              <p>
                <strong>Pickup Window:</strong> {selected.availablePickupTime}
              </p>
              {selected.description && (
                <p>
                  <strong>Description:</strong> {selected.description}
                </p>
              )}
              {selected.adminRemarks && (
                <p>
                  <strong>Admin Remarks:</strong> {selected.adminRemarks}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Check, X, Search, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function DonationApprovalPage() {
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [search, setSearch] = useState('');
  const [remarksMap, setRemarksMap] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/donations', {
        params: { status: statusFilter, search },
      });
      setDonations(data);
    } catch {
      showToast('Failed to load donations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, [statusFilter]);

  const handleDecision = async (id, decision) => {
    try {
      const adminRemarks = remarksMap[id] || '';
      await api.patch(`/donations/${id}/approve`, { status: decision, adminRemarks });
      showToast(`Donation ${decision.toLowerCase()} successfully!`);
      fetchDonations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-[#238636]" />
            Donation Approval
          </h2>
          <p className="text-sm text-[#4B6353] mt-0.5">
            Verify food freshness, expiry dates, and approve or reject submitted donations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ID, food, donor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchDonations()}
              className="input-field pl-9 w-56"
            />
          </div>
          <button onClick={fetchDonations} className="btn-secondary">
            Filter
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['Pending', 'Approved', 'Rejected', 'Completed', 'All'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              statusFilter === st
                ? 'bg-[#238636] text-white border-[#238636]'
                : 'bg-white text-[#314A39] border-[#E2E9E1] hover:bg-[#E7F5EA]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-10 text-center text-sm text-[#4B6353]">Loading donations...</div>
      ) : donations.length === 0 ? (
        <div className="card p-10 text-center text-sm text-[#4B6353]">
          No donations found in &ldquo;{statusFilter}&rdquo;.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {donations.map((d) => (
            <div key={d._id} className="card p-5 flex flex-col justify-between gap-4">
              <div className="flex gap-4">
                {d.foodImage && (
                  <img
                    src={d.foodImage}
                    alt={d.foodName}
                    className="w-24 h-24 rounded-xl object-cover border border-[#E2E9E1] shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#238636]">{d.donationId}</span>
                    <StatusBadge status={d.status} isExpired={d.isExpired} />
                  </div>
                  <h3 className="font-bold text-base text-[#162B1D] mt-1">{d.foodName}</h3>
                  <p className="text-xs text-[#4B6353]">
                    Donor: <strong>{d.donorName}</strong> · {d.foodCategory}
                  </p>
                  <p className="text-xs text-[#314A39] mt-1.5">
                    Qty: <strong>{d.quantity} {d.unit}</strong> · Serves{' '}
                    <strong>{d.peopleServed}</strong> people
                  </p>
                  <p className="text-xs text-[#4B6353] mt-1">
                    Prep: {new Date(d.preparationDate).toLocaleString()}
                  </p>
                  <p
                    className={`text-xs mt-0.5 font-semibold ${
                      d.isExpired ? 'text-red-600' : 'text-[#238636]'
                    }`}
                  >
                    Expiry: {new Date(d.expiryDate).toLocaleString()}
                  </p>
                  <p className="text-xs text-[#4B6353] mt-1 truncate">
                    Address: {d.pickupAddress} ({d.availablePickupTime})
                  </p>
                </div>
              </div>

              {d.isExpired && d.status === 'Pending' && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  This food has passed its expiry date and cannot be approved.
                </div>
              )}

              {d.status === 'Pending' && (
                <div className="pt-3 border-t border-[#EFF3EE] space-y-2.5">
                  <input
                    type="text"
                    placeholder="Optional admin remarks..."
                    value={remarksMap[d._id] || ''}
                    onChange={(e) => setRemarksMap({ ...remarksMap, [d._id]: e.target.value })}
                    className="input-field py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDecision(d._id, 'Approved')}
                      disabled={d.isExpired}
                      className="btn-primary flex-1 py-2"
                    >
                      <Check className="w-4 h-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleDecision(d._id, 'Rejected')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 font-semibold text-sm hover:bg-red-100 flex-1 transition"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

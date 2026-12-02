import React, { useEffect, useState } from 'react';
import { UtensilsCrossed, Search, MapPin, Clock, Users, Send, Check, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function FoodRequestPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [availableDonations, setAvailableDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [requestForm, setRequestForm] = useState({
    ngoId: '',
    ngoName: profile?.ngoName || user?.name || '',
    requestedQuantity: '',
    peopleCount: '',
    urgency: 'Medium',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [donRes, reqRes] = await Promise.all([
        api.get('/donations', { params: { availableOnly: 'true', category, search } }),
        api.get('/requests'),
      ]);
      setAvailableDonations(donRes.data);
      setRequests(reqRes.data);
      if (user?.role === 'Admin') {
        const ngoRes = await api.get('/masters/ngos');
        setNgos(ngoRes.data);
      }
    } catch {
      showToast('Failed to load food request data', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, [category]);

  const openRequestModal = (donation) => {
    setSelectedDonation(donation);
    setRequestForm((prev) => ({
      ...prev,
      ngoName: profile?.ngoName || prev.ngoName || user?.name || '',
      requestedQuantity: String(donation.remainingQuantity),
      peopleCount: String(donation.peopleServed),
      urgency: 'Medium',
      notes: '',
    }));
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDonation) return;
    try {
      setSubmitting(true);
      await api.post('/requests', {
        donationId: selectedDonation._id,
        ngoId: requestForm.ngoId || undefined,
        ngoName: requestForm.ngoName,
        requestedQuantity: Number(requestForm.requestedQuantity),
        peopleCount: Number(requestForm.peopleCount),
        urgency: requestForm.urgency,
        notes: requestForm.notes,
      });
      showToast('Food request submitted successfully!');
      setSelectedDonation(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminRequestDecision = async (reqId, status) => {
    try {
      await api.patch(`/requests/${reqId}/status`, { status });
      showToast(`Request marked as ${status}`);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update request', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
            <UtensilsCrossed className="w-6 h-6 text-[#238636]" />
            Food Request Form & Available Pool
          </h2>
          <p className="text-sm text-[#4B6353] mt-0.5">
            Only approved, non-expired food donations with available quantities are shown below.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search food or area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadData()}
              className="input-field pl-9 w-56"
            />
          </div>
          <button onClick={loadData} className="btn-secondary">
            Search
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Veg', 'Non-Veg', 'Fruits', 'Bakery', 'Packaged Food'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              category === cat
                ? 'bg-[#238636] text-white border-[#238636]'
                : 'bg-white text-[#314A39] border-[#E2E9E1] hover:bg-[#E7F5EA]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Available Food Cards */}
      {availableDonations.length === 0 ? (
        <div className="card p-10 text-center text-sm text-[#4B6353]">
          No approved, non-expired food donations currently available.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {availableDonations.map((d) => (
            <div key={d._id} className="card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#238636]">{d.donationId}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E7F5EA] text-[#1A6829] font-semibold">
                    {d.foodCategory}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#162B1D]">{d.foodName}</h3>
                <p className="text-xs text-[#4B6353] mt-0.5">From: {d.donorName}</p>
                <div className="mt-3 p-3 rounded-xl bg-[#FAF9F5] border border-[#E2E9E1] flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-[#4B6353]">Available Qty</p>
                    <p className="text-base font-extrabold text-[#238636]">
                      {d.remainingQuantity} {d.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#4B6353]">Est. Serves</p>
                    <p className="text-sm font-bold text-[#162B1D] flex items-center gap-1 justify-end">
                      <Users className="w-3.5 h-3.5 text-[#238636]" /> {d.peopleServed}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-xs text-[#4B6353]">
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#238636] shrink-0" /> {d.pickupAddress}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#238636] shrink-0" /> Exp:{' '}
                    {new Date(d.expiryDate).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => openRequestModal(d)}
                className="btn-primary w-full mt-4"
              >
                <Send className="w-4 h-4" /> Request Food
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Food Request Modal */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#238636]">{selectedDonation.donationId}</p>
                <h3 className="text-lg font-extrabold text-[#162B1D]">
                  Request: {selectedDonation.foodName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDonation(null)}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-4">
              {user?.role === 'Admin' && ngos.length > 0 && (
                <div>
                  <label className="label-text">Select NGO</label>
                  <select
                    value={requestForm.ngoId}
                    onChange={(e) => {
                      const found = ngos.find((n) => n._id === e.target.value);
                      setRequestForm({
                        ...requestForm,
                        ngoId: e.target.value,
                        ngoName: found ? found.ngoName : requestForm.ngoName,
                      });
                    }}
                    className="input-field"
                  >
                    <option value="">-- Choose NGO --</option>
                    {ngos.map((n) => (
                      <option key={n._id} value={n._id}>
                        {n.ngoName} ({n.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="label-text">NGO / Receiver Name *</label>
                <input
                  type="text"
                  required
                  value={requestForm.ngoName}
                  onChange={(e) => setRequestForm({ ...requestForm, ngoName: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">
                    Requested Qty (Max {selectedDonation.remainingQuantity} {selectedDonation.unit}) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max={selectedDonation.remainingQuantity}
                    required
                    value={requestForm.requestedQuantity}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, requestedQuantity: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Beneficiaries Count</label>
                  <input
                    type="number"
                    min="1"
                    value={requestForm.peopleCount}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, peopleCount: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Urgency Level</label>
                <select
                  value={requestForm.urgency}
                  onChange={(e) => setRequestForm({ ...requestForm, urgency: e.target.value })}
                  className="input-field"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>

              <div>
                <label className="label-text">Request Notes</label>
                <textarea
                  rows={2}
                  value={requestForm.notes}
                  onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                  placeholder="Distribution site or special instructions..."
                  className="input-field"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDonation(null)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? 'Submitting...' : 'Submit Food Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submitted Requests Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-[#E2E9E1]">
          <h3 className="font-bold text-base text-[#162B1D]">Food Requests Log</h3>
          <p className="text-xs text-[#4B6353]">Track submitted NGO requests and allocation status</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                <th className="px-4 py-3">Request ID</th>
                <th className="px-4 py-3">Donation</th>
                <th className="px-4 py-3">NGO Name</th>
                <th className="px-4 py-3">Requested Qty</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status</th>
                {user?.role === 'Admin' && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#4B6353]">
                    No food requests submitted yet.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r._id} className="hover:bg-[#FAF9F5]">
                    <td className="px-4 py-3 font-bold text-[#238636]">{r.requestId}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#162B1D]">{r.donationId?.foodName || '-'}</p>
                      <p className="text-xs text-[#6A8071]">{r.donationId?.donationId}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">{r.ngoName}</td>
                    <td className="px-4 py-3">
                      {r.requestedQuantity} {r.donationId?.unit || 'kg'}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{r.urgency}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    {user?.role === 'Admin' && (
                      <td className="px-4 py-3">
                        {r.status === 'Pending' ? (
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleAdminRequestDecision(r._id, 'Approved')}
                              className="p-1.5 rounded-lg bg-[#E7F5EA] text-[#1A6829] hover:bg-[#D5EDD9]"
                              title="Approve"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleAdminRequestDecision(r._id, 'Rejected')}
                              className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                              title="Reject"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#6A8071]">Processed</span>
                        )}
                      </td>
                    )}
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

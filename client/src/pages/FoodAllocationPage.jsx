import React, { useEffect, useState } from 'react';
import { GitFork, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function FoodAllocationPage() {
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    requestId: '',
    donationId: '',
    ngoId: '',
    ngoName: '',
    volunteerId: '',
    allocatedQuantity: '',
  });

  const loadAll = async () => {
    try {
      const [donRes, reqRes, ngoRes, volRes, allocRes] = await Promise.all([
        api.get('/donations', { params: { availableOnly: 'true' } }),
        api.get('/requests'),
        api.get('/masters/ngos'),
        api.get('/masters/volunteers'),
        api.get('/allocations'),
      ]);
      setDonations(donRes.data);
      setRequests(reqRes.data.filter((r) => ['Pending', 'Approved'].includes(r.status)));
      setNgos(ngoRes.data.filter((n) => n.isActive));
      setVolunteers(volRes.data.filter((v) => v.isActive));
      setAllocations(allocRes.data);
    } catch {
      showToast('Failed to load allocation data', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRequestSelect = (reqId) => {
    const reqObj = requests.find((r) => r._id === reqId);
    if (!reqObj) {
      setForm({ ...form, requestId: '' });
      return;
    }
    setForm({
      ...form,
      requestId: reqId,
      donationId: reqObj.donationId?._id || '',
      ngoId: reqObj.ngoId?._id || '',
      ngoName: reqObj.ngoName,
      allocatedQuantity: String(
        Math.min(reqObj.requestedQuantity, reqObj.donationId?.remainingQuantity || reqObj.requestedQuantity)
      ),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/allocations', {
        donationId: form.donationId,
        requestId: form.requestId || null,
        ngoId: form.ngoId || null,
        ngoName: form.ngoName,
        volunteerId: form.volunteerId || null,
        allocatedQuantity: Number(form.allocatedQuantity),
      });
      showToast('Food allocated and volunteer notified!');
      setForm({
        requestId: '',
        donationId: '',
        ngoId: '',
        ngoName: '',
        volunteerId: '',
        allocatedQuantity: '',
      });
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Allocation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedDonationObj = donations.find((d) => d._id === form.donationId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
          <GitFork className="w-6 h-6 text-[#238636]" />
          Food Allocation
        </h2>
        <p className="text-sm text-[#4B6353] mt-0.5">
          Allocate approved non-expired food donations to NGOs and assign pickup volunteers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label-text">Link Pending NGO Request (Optional)</label>
            <select
              value={form.requestId}
              onChange={(e) => handleRequestSelect(e.target.value)}
              className="input-field"
            >
              <option value="">-- Direct Allocation (No Request) --</option>
              {requests.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.requestId}: {r.ngoName} → {r.donationId?.foodName} ({r.requestedQuantity}{' '}
                  {r.donationId?.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Approved Food Donation *</label>
            <select
              required
              value={form.donationId}
              onChange={(e) => {
                const don = donations.find((d) => d._id === e.target.value);
                setForm({
                  ...form,
                  donationId: e.target.value,
                  allocatedQuantity: don ? String(don.remainingQuantity) : '',
                });
              }}
              className="input-field"
            >
              <option value="">-- Select Available Donation --</option>
              {donations.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.donationId} · {d.foodName} ({d.remainingQuantity} {d.unit} left)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Allocate To NGO *</label>
            <select
              required={!form.ngoName}
              value={form.ngoId}
              onChange={(e) => {
                const n = ngos.find((x) => x._id === e.target.value);
                setForm({
                  ...form,
                  ngoId: e.target.value,
                  ngoName: n ? n.ngoName : form.ngoName,
                });
              }}
              className="input-field"
            >
              <option value="">-- Select NGO --</option>
              {ngos.map((n) => (
                <option key={n._id} value={n._id}>
                  {n.ngoName} ({n.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">
              Allocated Quantity{' '}
              {selectedDonationObj ? `(Max ${selectedDonationObj.remainingQuantity} ${selectedDonationObj.unit})` : ''} *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max={selectedDonationObj?.remainingQuantity || undefined}
              required
              value={form.allocatedQuantity}
              onChange={(e) => setForm({ ...form, allocatedQuantity: e.target.value })}
              placeholder="Quantity to allocate"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Assign Volunteer</label>
            <select
              value={form.volunteerId}
              onChange={(e) => setForm({ ...form, volunteerId: e.target.value })}
              className="input-field"
            >
              <option value="">-- Open / Unassigned --</option>
              {volunteers.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name} ({v.vehicleType} · {v.availabilityStatus})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Allocating...' : 'Confirm Allocation'}
            </button>
          </div>
        </div>
      </form>

      {/* Allocations Table */}
      <div className="card overflow-hidden">
        <div className="p-5 border-b border-[#E2E9E1]">
          <h3 className="font-bold text-base text-[#162B1D]">Allocation Registry</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                <th className="px-4 py-3">Allocation ID</th>
                <th className="px-4 py-3">Food Item</th>
                <th className="px-4 py-3">NGO</th>
                <th className="px-4 py-3">Volunteer</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Pickup</th>
                <th className="px-4 py-3">Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {allocations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#4B6353]">
                    No allocations created yet.
                  </td>
                </tr>
              ) : (
                allocations.map((a) => (
                  <tr key={a._id} className="hover:bg-[#FAF9F5]">
                    <td className="px-4 py-3 font-bold text-[#238636]">{a.allocationId}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#162B1D]">{a.donationId?.foodName || '-'}</p>
                      <p className="text-xs text-[#6A8071]">{a.donationId?.donationId}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">{a.ngoName}</td>
                    <td className="px-4 py-3 text-[#4B6353]">{a.volunteerName || 'Unassigned'}</td>
                    <td className="px-4 py-3">
                      {a.allocatedQuantity} {a.donationId?.unit || 'kg'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.pickupStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.deliveryStatus} />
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

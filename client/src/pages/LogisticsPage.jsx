import React, { useEffect, useState } from 'react';
import { Truck, PackageCheck, MapPin, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function LogisticsPage({ mode = 'pickup' }) {
  const { showToast } = useToast();
  const [allocations, setAllocations] = useState([]);
  const [notesMap, setNotesMap] = useState({});
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadAllocations = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/allocations');
      setAllocations(data);
    } catch {
      showToast('Failed to load assignments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllocations();
  }, [mode]);

  const handlePickup = async (id) => {
    try {
      await api.patch(`/allocations/${id}/pickup`, {
        pickupStatus: 'Picked Up',
        pickupNotes: notesMap[id] || 'Picked up on schedule',
      });
      showToast('Pickup confirmed! Food is now In Transit.');
      loadAllocations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Pickup update failed', 'error');
    }
  };

  const handleDelivery = async (id, status) => {
    try {
      await api.patch(`/allocations/${id}/delivery`, {
        deliveryStatus: status,
        deliveryNotes: notesMap[id] || (status === 'Delivered' ? 'Delivered safely to NGO' : ''),
      });
      showToast(
        status === 'Delivered'
          ? 'Delivery completed! Donor, NGO, and Admin have been notified.'
          : `Delivery status updated to ${status}`
      );
      loadAllocations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delivery update failed', 'error');
    }
  };

  const filtered = allocations.filter((a) => {
    if (filter === 'All') return true;
    if (mode === 'pickup') return a.pickupStatus === filter;
    return a.deliveryStatus === filter;
  });

  const isPickup = mode === 'pickup';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
          {isPickup ? (
            <Truck className="w-6 h-6 text-[#238636]" />
          ) : (
            <PackageCheck className="w-6 h-6 text-[#238636]" />
          )}
          {isPickup ? 'Pickup Management' : 'Delivery Management'}
        </h2>
        <p className="text-sm text-[#4B6353] mt-0.5">
          {isPickup
            ? 'Collect allocated food donations from donors and confirm pickup.'
            : 'Track in-transit deliveries and confirm handover at NGO centers.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(isPickup
          ? ['All', 'Pending', 'Picked Up']
          : ['All', 'Pending', 'In Transit', 'Delivered']
        ).map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              filter === st
                ? 'bg-[#238636] text-white border-[#238636]'
                : 'bg-white text-[#314A39] border-[#E2E9E1] hover:bg-[#E7F5EA]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-10 text-center text-sm text-[#4B6353]">Loading tasks...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-[#4B6353]">
          No assignments match the selected filter.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((a) => (
            <div key={a._id} className="card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#238636]">
                    {a.allocationId} · {a.donationId?.donationId}
                  </span>
                  <h3 className="font-bold text-base text-[#162B1D] mt-0.5">
                    {a.donationId?.foodName}
                  </h3>
                  <p className="text-xs text-[#4B6353]">
                    Qty: <strong>{a.allocatedQuantity} {a.donationId?.unit || 'kg'}</strong> ·{' '}
                    Serves ~{a.peopleServed} people
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={isPickup ? a.pickupStatus : a.deliveryStatus} />
                  <span className="text-[11px] text-[#6A8071]">
                    Volunteer: {a.volunteerName || 'Unassigned'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E2E9E1] space-y-1.5 text-xs">
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#238636] shrink-0 mt-0.5" />
                  <span>
                    <strong>Pickup From:</strong> {a.donationId?.donorName} —{' '}
                    {a.donationId?.pickupAddress} ({a.donationId?.availablePickupTime})
                  </span>
                </p>
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Deliver To:</strong> {a.ngoName}
                    {a.ngoId?.address ? ` — ${a.ngoId.address}` : ''}
                  </span>
                </p>
              </div>

              {isPickup && a.pickupStatus === 'Pending' && (
                <div className="space-y-2.5 pt-2 border-t border-[#EFF3EE]">
                  <input
                    type="text"
                    placeholder="Pickup remarks (optional)..."
                    value={notesMap[a._id] || ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [a._id]: e.target.value })}
                    className="input-field py-2 text-xs"
                  />
                  <button onClick={() => handlePickup(a._id)} className="btn-primary w-full">
                    <Truck className="w-4 h-4" /> Mark as Picked Up
                  </button>
                </div>
              )}

              {!isPickup && a.deliveryStatus !== 'Delivered' && (
                <div className="space-y-2.5 pt-2 border-t border-[#EFF3EE]">
                  <input
                    type="text"
                    placeholder="Delivery confirmation notes..."
                    value={notesMap[a._id] || ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [a._id]: e.target.value })}
                    className="input-field py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    {a.deliveryStatus === 'Pending' && (
                      <button
                        onClick={() => handleDelivery(a._id, 'In Transit')}
                        className="btn-secondary flex-1"
                      >
                        Mark In Transit
                      </button>
                    )}
                    <button
                      onClick={() => handleDelivery(a._id, 'Delivered')}
                      className="btn-primary flex-1"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Mark Delivered
                    </button>
                  </div>
                </div>
              )}

              {((isPickup && a.pickupStatus === 'Picked Up') ||
                (!isPickup && a.deliveryStatus === 'Delivered')) && (
                <div className="text-xs font-semibold text-[#1A6829] bg-[#E7F5EA] px-3 py-2 rounded-xl">
                  {isPickup
                    ? `Picked up at ${a.pickedUpAt ? new Date(a.pickedUpAt).toLocaleString() : 'confirmed'}`
                    : `Delivered at ${a.deliveredAt ? new Date(a.deliveredAt).toLocaleString() : 'confirmed'}`}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

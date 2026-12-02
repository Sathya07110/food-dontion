import React, { useState, useEffect } from 'react';
import { HeartHandshake, Upload, Sparkles, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const DEFAULT_CATEGORIES = ['Veg', 'Non-Veg', 'Fruits', 'Bakery', 'Packaged Food'];

export default function FoodDonationFormPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [locations, setLocations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [myDonations, setMyDonations] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const nowLocal = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };
  const futureLocal = (hours) => {
    const d = new Date(Date.now() + hours * 3600 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  const [form, setForm] = useState({
    donorId: '',
    donorName: profile?.donorName || user?.name || '',
    foodName: '',
    foodCategory: 'Veg',
    quantity: '',
    unit: 'kg',
    peopleServed: '',
    preparationDate: nowLocal(),
    expiryDate: futureLocal(12),
    pickupAddress: profile?.address || user?.address || '',
    locationId: '',
    availablePickupTime: '05:00 PM - 09:00 PM',
    description: '',
    foodImage: '/uploads/veg-meals.svg',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('/uploads/veg-meals.svg');

  const loadContext = async () => {
    try {
      const [catRes, locRes, donRes] = await Promise.all([
        api.get('/masters/categories'),
        api.get('/masters/locations'),
        api.get('/donations'),
      ]);
      if (catRes.data?.length) {
        setCategories(catRes.data.filter((c) => c.isActive).map((c) => c.name));
      }
      setLocations(locRes.data.filter((l) => l.isActive));
      setMyDonations(donRes.data.slice(0, 6));

      if (user?.role === 'Admin') {
        const donorsRes = await api.get('/masters/donors');
        setDonors(donorsRes.data);
      }
    } catch {
      // fallback silently
    }
  };

  useEffect(() => {
    loadContext();
  }, []);

  useEffect(() => {
    if (profile?.donorName) {
      setForm((prev) => ({
        ...prev,
        donorName: prev.donorName || profile.donorName,
        pickupAddress: prev.pickupAddress || profile.address || '',
      }));
    }
  }, [profile]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (new Date(form.expiryDate) <= new Date(form.preparationDate)) {
      showToast('Expiry Date must be after Food Preparation Date.', 'error');
      return;
    }
    if (new Date(form.expiryDate) <= new Date()) {
      showToast('Expiry Date must be in the future.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, v);
      });
      if (imageFile) {
        fd.append('foodImageFile', imageFile);
      }

      const { data } = await api.post('/donations', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast(`Donation ${data.donationId} submitted and awaiting Admin approval!`);
      setForm((prev) => ({
        ...prev,
        foodName: '',
        quantity: '',
        peopleServed: '',
        description: '',
      }));
      setImageFile(null);
      loadContext();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit donation', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
            <HeartHandshake className="w-6 h-6 text-[#238636]" />
            Food Donation Form
          </h2>
          <p className="text-sm text-[#4B6353] mt-0.5">
            Submit surplus food details. Admin reviews and approves safe donations for NGOs.
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-[#E7F5EA] border border-[#CBE7D0] text-xs font-bold text-[#1A6829]">
          Donation ID: Auto-Generated (FD-2026-XXXX) · Initial Status: Pending
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 card p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            {user?.role === 'Admin' && donors.length > 0 ? (
              <div>
                <label className="label-text">Select Donor (Donor Master)</label>
                <select
                  value={form.donorId}
                  onChange={(e) => {
                    const selected = donors.find((d) => d._id === e.target.value);
                    setForm({
                      ...form,
                      donorId: e.target.value,
                      donorName: selected ? selected.donorName : form.donorName,
                      pickupAddress: selected ? selected.address : form.pickupAddress,
                    });
                  }}
                  className="input-field"
                >
                  <option value="">-- Custom / Current Admin --</option>
                  {donors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.donorName} ({d.donorType})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className={user?.role === 'Admin' ? '' : 'sm:col-span-2'}>
              <label className="label-text">Donor Name *</label>
              <input
                type="text"
                required
                value={form.donorName}
                onChange={(e) => setForm({ ...form, donorName: e.target.value })}
                placeholder="Restaurant, Hotel, or Donor Name"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Food Name *</label>
              <input
                type="text"
                required
                value={form.foodName}
                onChange={(e) => setForm({ ...form, foodName: e.target.value })}
                placeholder="e.g., Veg Pulao & Dal"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Food Category *</label>
              <select
                value={form.foodCategory}
                onChange={(e) => setForm({ ...form, foodCategory: e.target.value })}
                className="input-field"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label-text">Quantity *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="25"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Unit</label>
                <select
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="input-field"
                >
                  <option value="kg">kg</option>
                  <option value="plates">plates</option>
                  <option value="boxes">boxes</option>
                  <option value="packets">packets</option>
                  <option value="liters">liters</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">Number of People Served *</label>
              <input
                type="number"
                min="1"
                required
                value={form.peopleServed}
                onChange={(e) => setForm({ ...form, peopleServed: e.target.value })}
                placeholder="e.g., 60"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Food Preparation Date *
              </label>
              <input
                type="datetime-local"
                required
                value={form.preparationDate}
                onChange={(e) => setForm({ ...form, preparationDate: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Expiry Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Location Zone (Optional)</label>
              <select
                value={form.locationId}
                onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                className="input-field"
              >
                <option value="">-- Select Food Hub / Area --</option>
                {locations.map((loc) => (
                  <option key={loc._id} value={loc._id}>
                    {loc.city} - {loc.areaName} ({loc.zone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Available Pickup Time *</label>
              <input
                type="text"
                required
                value={form.availablePickupTime}
                onChange={(e) => setForm({ ...form, availablePickupTime: e.target.value })}
                placeholder="e.g., 05:00 PM - 08:30 PM"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-text flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Pickup Address *
              </label>
              <input
                type="text"
                required
                value={form.pickupAddress}
                onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
                placeholder="Complete pickup street address and landmark"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Food Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Packaging details, allergens, spice level, storage instructions..."
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Food Image Upload</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-dashed border-[#B7D1B7] bg-[#FAF9F5]">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Food preview"
                    className="w-24 h-16 rounded-lg object-cover border border-[#E2E9E1]"
                  />
                )}
                <div className="flex-1">
                  <label className="btn-secondary cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Choose Food Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-[#4B6353] mt-1.5">
                    Upload JPG/PNG/WEBP (max 5MB) or keep default category visual.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button type="submit" disabled={submitting} className="btn-primary px-6 py-3">
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Submitting Donation...' : 'Submit Food Donation'}
            </button>
          </div>
        </form>

        {/* Right: Recent Submissions & Rules */}
        <div className="space-y-5">
          <div className="card p-5 bg-[#F2FAF4] border-[#CBE7D0]">
            <h3 className="font-bold text-sm text-[#1A6829] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Safety & Workflow Rules
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#314A39]">
              <li>• Donations start in <strong>Pending</strong> status for Admin quality check.</li>
              <li>• Expired food is automatically hidden from NGOs and blocked from allocation.</li>
              <li>• You receive instant notifications when approved, requested, or delivered.</li>
            </ul>
          </div>

          <div className="card p-5">
            <h3 className="font-bold text-sm text-[#162B1D] mb-3">Your Recent Donations</h3>
            <div className="space-y-3">
              {myDonations.length === 0 ? (
                <p className="text-xs text-[#4B6353]">No donations submitted yet.</p>
              ) : (
                myDonations.map((d) => (
                  <div
                    key={d._id}
                    className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E2E9E1] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#238636]">{d.donationId}</p>
                      <p className="text-sm font-semibold text-[#162B1D] truncate">{d.foodName}</p>
                      <p className="text-[11px] text-[#4B6353]">
                        {d.quantity} {d.unit} · {d.peopleServed} people
                      </p>
                    </div>
                    <StatusBadge status={d.status} isExpired={d.isExpired} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

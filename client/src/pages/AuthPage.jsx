import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Shield, Store, Building2, Truck, ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';

const DEMO_ACCOUNTS = [
  {
    role: 'Admin',
    email: 'admin@foodloop.org',
    password: 'password123',
    icon: Shield,
    desc: 'Approvals, Allocations, Masters & Reports',
  },
  {
    role: 'Donor',
    email: 'donor@foodloop.org',
    password: 'password123',
    icon: Store,
    desc: 'Submit surplus food & track status',
  },
  {
    role: 'NGO',
    email: 'ngo@foodloop.org',
    password: 'password123',
    icon: Building2,
    desc: 'Browse approved food & submit requests',
  },
  {
    role: 'Volunteer',
    email: 'volunteer@foodloop.org',
    password: 'password123',
    icon: Truck,
    desc: 'Manage pickups & delivery updates',
  },
];

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') || 'Donor';

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: ['Donor', 'NGO', 'Volunteer'].includes(initialRole) ? initialRole : 'Donor',
    phone: '',
    address: '',
    organizationName: '',
    donorType: 'Restaurant',
    registrationNumber: '',
    servingCapacity: 100,
    vehicleType: 'Bike',
    serviceArea: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const { user, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/app/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(form.email, form.password);
        showToast('Welcome back to FoodLoop!');
      } else {
        await register(form);
        showToast('Account created successfully!');
      }
      navigate('/app/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (acc) => {
    try {
      setSubmitting(true);
      await login(acc.email, acc.password);
      showToast(`Signed in as ${acc.role} (${acc.email})`);
      navigate('/app/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Demo login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F2FAF4] via-[#FAF9F5] to-[#E7F5EA] flex flex-col justify-center py-10 px-4">
      <div className="max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#314A39] hover:text-[#238636]">
            <ArrowLeft className="w-4 h-4" /> Back to Public Portal
          </Link>
          <BrandLogo />
        </div>

        <div className="grid lg:grid-cols-5 gap-6 items-start">
          {/* Left: Login / Register Form */}
          <div className="lg:col-span-3 card p-6 sm:p-8">
            <div className="flex gap-2 p-1 rounded-xl bg-[#F4F6F0] mb-6">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === 'login' ? 'bg-white text-[#162B1D] shadow-xs' : 'text-[#4B6353]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === 'register' ? 'bg-white text-[#162B1D] shadow-xs' : 'text-[#4B6353]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="label-text">Register As</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Donor', 'NGO', 'Volunteer'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setForm({ ...form, role: r })}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                            form.role === r
                              ? 'bg-[#238636] text-white border-[#238636]'
                              : 'bg-white text-[#314A39] border-[#D4DFD3] hover:bg-[#F2FAF4]'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-text">Full Name</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Contact person name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-text">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98..."
                        className="input-field"
                      />
                    </div>
                  </div>

                  {form.role === 'Donor' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">Donor / Organization Name</label>
                        <input
                          type="text"
                          value={form.organizationName}
                          onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                          placeholder="e.g., Green Leaf Hotel"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="label-text">Donor Type</label>
                        <select
                          value={form.donorType}
                          onChange={(e) => setForm({ ...form, donorType: e.target.value })}
                          className="input-field"
                        >
                          <option>Restaurant</option>
                          <option>Hotel</option>
                          <option>Event Organizer</option>
                          <option>Supermarket</option>
                          <option>Individual</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {form.role === 'NGO' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">NGO Name</label>
                        <input
                          type="text"
                          required
                          value={form.organizationName}
                          onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                          placeholder="e.g., HopeHands Foundation"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="label-text">Registration Number</label>
                        <input
                          type="text"
                          value={form.registrationNumber}
                          onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                          placeholder="NGO-REG-2026"
                          className="input-field"
                        />
                      </div>
                    </div>
                  )}

                  {form.role === 'Volunteer' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">Vehicle Type</label>
                        <select
                          value={form.vehicleType}
                          onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                          className="input-field"
                        >
                          <option>Bike</option>
                          <option>Scooter</option>
                          <option>Car</option>
                          <option>Van</option>
                          <option>Truck</option>
                          <option>On Foot</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-text">Service Area</label>
                        <input
                          type="text"
                          value={form.serviceArea}
                          onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
                          placeholder="e.g., Indiranagar"
                          className="input-field"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="label-text">Address</label>
                    <input
                      type="text"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Full street address & city"
                      className="input-field"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="label-text">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@foodloop.org"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-4 h-4" /> {submitting ? 'Signing In...' : 'Sign In'}
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />{' '}
                    {submitting ? 'Creating Account...' : 'Create FoodLoop Account'}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: One-Click Demo Role Access */}
          <div className="lg:col-span-2 card p-6 bg-white">
            <h2 className="font-bold text-base text-[#162B1D]">Instant Role Demo Login</h2>
            <p className="text-xs text-[#4B6353] mt-1 mb-4">
              Click any role below to explore its permissions and workflow immediately (password:{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#F4F6F0] font-semibold">password123</code>).
            </p>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc)}
                    className="w-full text-left p-3.5 rounded-xl border border-[#E2E9E1] bg-[#FAF9F5] hover:bg-[#E7F5EA] hover:border-[#238636]/50 transition flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#238636] text-white flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#162B1D]">Login as {acc.role}</p>
                      <p className="text-[11px] text-[#4B6353] truncate">{acc.email}</p>
                      <p className="text-[11px] text-[#238636] font-medium mt-0.5">{acc.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

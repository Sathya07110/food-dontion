import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Search,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Leaf,
  ArrowRight,
  Mail,
  Phone,
  Send,
  Utensils,
  Building2,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [impact, setImpact] = useState({
    totalDonations: 0,
    mealsServed: 0,
    foodSavedKg: 0,
    activeNGOs: 0,
    totalDonors: 0,
    activeVolunteers: 0,
  });
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingDonations, setLoadingDonations] = useState(true);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  const loadData = async () => {
    try {
      setLoadingDonations(true);
      const [donRes, impRes] = await Promise.all([
        api.get('/donations/public', {
          params: {
            category: categoryFilter,
            search: searchQuery,
          },
        }),
        api.get('/dashboard/public-impact'),
      ]);
      setDonations(donRes.data);
      setImpact(impRes.data);
    } catch {
      // silent fallback
    } finally {
      setLoadingDonations(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      setSendingContact(true);
      await api.post('/contact', contactForm);
      showToast('Message sent! Our FoodLoop team will get back to you soon.');
      setContactForm({ name: '', email: '', subject: 'General Inquiry', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send message', 'error');
    } finally {
      setSendingContact(false);
    }
  };

  const categories = ['All', 'Veg', 'Non-Veg', 'Fruits', 'Bakery', 'Packaged Food'];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#162B1D]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E9E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#314A39]">
            <a href="#about" className="hover:text-[#238636] transition">
              About
            </a>
            <a href="#how-it-works" className="hover:text-[#238636] transition">
              How It Works
            </a>
            <a href="#available-food" className="hover:text-[#238636] transition">
              Available Food
            </a>
            <a href="#impact" className="hover:text-[#238636] transition">
              Our Impact
            </a>
            <a href="#contact" className="hover:text-[#238636] transition">
              Contact Us
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link to="/app/dashboard" className="btn-primary">
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/auth" className="btn-outline">
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="btn-primary hidden sm:inline-flex">
                  Join FoodLoop
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F2FAF4] via-[#FAF9F5] to-[#E7F5EA] border-b border-[#E2E9E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#CBE7D0] text-[#1A6829] text-xs font-bold mb-6 shadow-xs">
              <Leaf className="w-3.5 h-3.5 text-[#238636]" />
              Zero Food Waste · Community Relief Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#162B1D] leading-[1.1]">
              Share Food, <span className="text-[#238636]">Spread Happiness</span>
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-[#4B6353] max-w-xl leading-relaxed">
              Your surplus food can become someone&apos;s next meal. FoodLoop connects restaurants,
              hotels, supermarkets, and individuals with verified NGOs and volunteers in real time.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/app/donate' : '/auth?mode=register&role=Donor'}
                className="btn-primary px-6 py-3.5 text-base shadow-md shadow-[#238636]/20"
              >
                <HeartHandshake className="w-5 h-5" />
                Donate Food
              </Link>
              <a
                href="#available-food"
                className="btn-outline px-6 py-3.5 text-base bg-white border-[#238636]/30 text-[#1A6829] hover:bg-[#E7F5EA]"
              >
                <Search className="w-5 h-5" />
                Find Food
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 pt-8 border-t border-[#DCE6DB]">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#238636]">
                  {impact.mealsServed.toLocaleString()}+
                </p>
                <p className="text-xs font-medium text-[#4B6353] mt-0.5">Meals Shared</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#238636]">
                  {impact.foodSavedKg.toLocaleString()} kg
                </p>
                <p className="text-xs font-medium text-[#4B6353] mt-0.5">Surplus Rescued</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#238636]">
                  {impact.activeNGOs}+
                </p>
                <p className="text-xs font-medium text-[#4B6353] mt-0.5">Partner NGOs</p>
              </div>
            </div>
          </div>

          {/* Hero Illustration Card */}
          <div className="relative">
            <div className="card p-6 sm:p-8 bg-white/95 shadow-xl border-[#D5E6D4]">
              <div className="aspect-[16/10] rounded-2xl bg-gradient-to-br from-[#E7F5EA] to-[#FAF9F5] border border-[#D5E6D4] flex flex-col items-center justify-center p-6 text-center">
                <svg viewBox="0 0 280 160" className="w-full max-w-[260px] h-auto mb-3" fill="none">
                  <circle cx="140" cy="80" r="64" fill="#FFFFFF" stroke="#238636" strokeWidth="3" />
                  <path
                    d="M105 92h70c0 18-16 32-35 32s-35-14-35-32Z"
                    fill="#238636"
                    fillOpacity="0.16"
                    stroke="#238636"
                    strokeWidth="2.5"
                  />
                  <path d="M98 92h84" stroke="#238636" strokeWidth="2.5" strokeLinecap="round" />
                  <path
                    d="M140 50c-10 0-16 7-16 15 0 11 16 20 16 20s16-9 16-20c0-8-6-15-16-15Z"
                    fill="#238636"
                  />
                  <circle cx="72" cy="56" r="14" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                  <circle cx="208" cy="56" r="14" fill="#E7F5EA" stroke="#238636" strokeWidth="2" />
                  <circle cx="212" cy="114" r="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                </svg>
                <p className="font-bold text-[#162B1D] text-base">
                  Safe, Verified & Timely Food Redistribution
                </p>
                <p className="text-xs text-[#4B6353] mt-1">
                  Auto-expiry protection · Admin verification · Live volunteer delivery tracking
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E2E9E1] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#E7F5EA] text-[#238636] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#162B1D]">Quality Checked</p>
                    <p className="text-[11px] text-[#4B6353]">Admin approved listings</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E2E9E1] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#E7F5EA] text-[#238636] flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#162B1D]">Rapid Pickup</p>
                    <p className="text-[11px] text-[#4B6353]">Dedicated volunteer fleet</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About FoodLoop */}
      <section id="about" className="py-16 bg-white border-b border-[#E2E9E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#238636]">
              About FoodLoop
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#162B1D]">
              Bridging Surplus Food with Communities in Need
            </h2>
            <p className="mt-4 text-[#4B6353] leading-relaxed">
              Every day, tons of fresh, edible food go to waste at restaurants, hotels, weddings,
              supermarkets, and homes—while millions go hungry. FoodLoop provides a transparent,
              role-based platform that rescues surplus food before it expires and delivers it safely
              to verified NGOs and shelters.
            </p>
            <div className="mt-6 space-y-3">
              {[
                'Supports Restaurants, Hotels, Event Organizers, Supermarkets & Individuals',
                'Strict freshness & expiry validation ensures expired food is never listed',
                'Real-time notifications for approvals, requests, pickups, and deliveries',
                'Comprehensive impact and waste-reduction analytics',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#238636] shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-[#314A39]">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="card p-5 bg-[#FAF9F5]">
              <Utensils className="w-8 h-8 text-[#238636] mb-3" />
              <h3 className="font-bold text-base">Food Donors</h3>
              <p className="text-xs text-[#4B6353] mt-1">
                Post excess food details with preparation & expiry dates in under 60 seconds.
              </p>
            </div>
            <div className="card p-5 bg-[#FAF9F5]">
              <Building2 className="w-8 h-8 text-[#238636] mb-3" />
              <h3 className="font-bold text-base">Partner NGOs</h3>
              <p className="text-xs text-[#4B6353] mt-1">
                Browse approved fresh listings and request exact quantities for beneficiaries.
              </p>
            </div>
            <div className="card p-5 bg-[#FAF9F5]">
              <Truck className="w-8 h-8 text-[#238636] mb-3" />
              <h3 className="font-bold text-base">Volunteers</h3>
              <p className="text-xs text-[#4B6353] mt-1">
                Manage scheduled pickups and update live delivery statuses on the go.
              </p>
            </div>
            <div className="card p-5 bg-[#FAF9F5]">
              <Sparkles className="w-8 h-8 text-[#238636] mb-3" />
              <h3 className="font-bold text-base">Admin Oversight</h3>
              <p className="text-xs text-[#4B6353] mt-1">
                Verify food safety, allocate donations fairly, and monitor impact reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-[#FAF9F5] border-b border-[#E2E9E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#238636]">
              Simple 4-Step Workflow
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#162B1D]">How FoodLoop Works</h2>
            <p className="mt-2 text-sm text-[#4B6353]">
              From kitchen surplus to community nourishment in four transparent steps.
            </p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01',
                title: 'Donate Surplus Food',
                desc: 'Donors submit food category, quantity, servings, prep & expiry dates, and pickup window.',
              },
              {
                step: '02',
                title: 'Admin Approval',
                desc: 'Admins review food quality and expiry status, then approve listings for NGOs.',
              },
              {
                step: '03',
                title: 'NGO Request & Allocation',
                desc: 'Verified NGOs request needed quantities and Admins allocate food with a volunteer.',
              },
              {
                step: '04',
                title: 'Pickup & Delivery',
                desc: 'Volunteers collect the food and mark delivery complete, notifying everyone.',
              },
            ].map((item) => (
              <div key={item.step} className="card p-6 hover:border-[#238636]/50 transition">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E7F5EA] text-[#238636] font-extrabold text-sm">
                  {item.step}
                </span>
                <h3 className="mt-4 font-bold text-base text-[#162B1D]">{item.title}</h3>
                <p className="mt-2 text-xs text-[#4B6353] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Available Food Donations */}
      <section id="available-food" className="py-16 bg-white border-b border-[#E2E9E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#238636]">
                Live Approved Listings
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-[#162B1D]">
                Available Food Donations
              </h2>
              <p className="mt-1 text-sm text-[#4B6353]">
                Fresh, non-expired surplus food currently approved and ready for NGO requests.
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search food or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-9 w-56 sm:w-64"
                />
              </div>
              <button type="submit" className="btn-secondary">
                Search
              </button>
            </form>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                  categoryFilter === cat
                    ? 'bg-[#238636] text-white border-[#238636]'
                    : 'bg-[#FAF9F5] text-[#314A39] border-[#E2E9E1] hover:bg-[#E7F5EA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loadingDonations ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="card p-5 animate-pulse h-80 bg-[#FAF9F5]" />
              ))}
            </div>
          ) : donations.length === 0 ? (
            <div className="card p-12 text-center bg-[#FAF9F5]">
              <p className="font-bold text-base text-[#162B1D]">
                No matching approved food donations right now.
              </p>
              <p className="text-sm text-[#4B6353] mt-1">
                Check back shortly or donate surplus food to help your community.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {donations.map((d) => (
                <div
                  key={d._id}
                  className="card overflow-hidden flex flex-col hover:shadow-md transition"
                >
                  <div className="h-44 bg-[#F4F6F0] relative overflow-hidden">
                    {d.foodImage ? (
                      <img
                        src={d.foodImage}
                        alt={d.foodName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#238636]">
                        <Utensils className="w-12 h-12 opacity-40" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-white/95 text-[#1A6829] border border-[#CBE7D0]">
                      {d.foodCategory}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-[#238636] text-white">
                      {d.remainingQuantity} {d.unit} left
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-xs text-[#4B6353] mb-1">
                      <span className="font-semibold text-[#238636]">{d.donationId}</span>
                      <span>Donor: {d.donorName}</span>
                    </div>
                    <h3 className="font-bold text-lg text-[#162B1D]">{d.foodName}</h3>
                    <p className="text-xs text-[#4B6353] mt-1.5 line-clamp-2">{d.description}</p>

                    <div className="mt-4 space-y-1.5 text-xs text-[#314A39]">
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#238636] shrink-0" />
                        <span>Serves ~{d.peopleServed} people</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#238636] shrink-0" />
                        <span className="truncate">{d.pickupAddress}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#238636] shrink-0" />
                        <span>
                          Pickup: {d.availablePickupTime} · Exp:{' '}
                          {new Date(d.expiryDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFF3EE]">
                      <Link
                        to={user ? '/app/request-food' : '/auth?mode=register&role=NGO'}
                        className="btn-primary w-full"
                      >
                        Request This Food
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Our Impact */}
      <section id="impact" className="py-16 bg-[#238636] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C6EED0]">
            Measurable Community Impact
          </span>
          <h2 className="mt-2 text-3xl font-extrabold">Our Impact Together</h2>
          <p className="mt-2 text-sm text-[#E7F5EA] max-w-xl mx-auto">
            Every rescued meal reduces greenhouse emissions and brings warmth to families in need.
          </p>

          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Donations Logged', value: impact.totalDonations },
              { label: 'Meals Rescued & Served', value: `${impact.mealsServed}+` },
              { label: 'Surplus Food Saved', value: `${impact.foodSavedKg} kg` },
              { label: 'Active Donors & NGOs', value: impact.totalDonors + impact.activeNGOs },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-6"
              >
                <p className="text-3xl sm:text-4xl font-extrabold">{stat.value}</p>
                <p className="text-xs sm:text-sm text-[#DCF5E2] mt-1.5 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us */}
      <section id="contact" className="py-16 bg-[#FAF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-10 items-start">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#238636]">
              Get In Touch
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#162B1D]">Contact FoodLoop</h2>
            <p className="mt-3 text-sm text-[#4B6353] leading-relaxed">
              Want to partner as a restaurant chain, register an NGO, or volunteer in your city?
              Send us a message and our team will connect right away.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F5EA] text-[#238636] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-[#4B6353]">Email Us</p>
                  <p className="text-sm font-bold">support@foodloop.org</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F5EA] text-[#238636] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-[#4B6353]">24/7 Food Rescue Helpline</p>
                  <p className="text-sm font-bold">+91 80 4123 9900</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E7F5EA] text-[#238636] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-[#4B6353]">Headquarters</p>
                  <p className="text-sm font-bold">100 Feet Road, Indiranagar, Bengaluru</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="card p-6 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Your Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Full name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Email Address</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="label-text">Subject</label>
              <input
                type="text"
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Message</label>
              <textarea
                rows={4}
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Tell us how you would like to collaborate..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={sendingContact} className="btn-primary w-full">
              <Send className="w-4 h-4" />
              {sendingContact ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#162B1D] text-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#238636] flex items-center justify-center font-bold">
                F
              </div>
              <span className="text-lg font-extrabold">FoodLoop</span>
            </div>
            <p className="text-xs text-[#B5C9BA] mt-3 leading-relaxed">
              Reducing food waste and fighting hunger by connecting surplus food donors with NGOs
              and dedicated volunteers.
            </p>
          </div>
          <div>
            <p className="font-bold text-sm mb-3">Quick Links</p>
            <ul className="space-y-2 text-xs text-[#B5C9BA]">
              <li>
                <a href="#about" className="hover:text-white">
                  About FoodLoop
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#available-food" className="hover:text-white">
                  Available Donations
                </a>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white">
                  Partner Portal Login
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-sm mb-3">Roles</p>
            <ul className="space-y-2 text-xs text-[#B5C9BA]">
              <li>Donors (Restaurants, Hotels, Events)</li>
              <li>NGOs & Community Kitchens</li>
              <li>Pickup & Delivery Volunteers</li>
              <li>Platform Administrators</li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-sm mb-3">Follow Us</p>
            <div className="flex items-center gap-3">
              {[
                { name: 'Twitter / X', href: 'https://x.com', label: 'X' },
                { name: 'Instagram', href: 'https://instagram.com', label: 'IG' },
                { name: 'LinkedIn', href: 'https://linkedin.com', label: 'in' },
                { name: 'Facebook', href: 'https://facebook.com', label: 'fb' },
              ].map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#238636] flex items-center justify-center text-xs font-bold transition"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-[#9DB3A3]">
          © {new Date().getFullYear()} FoodLoop Food Donation Platform. Built with MERN Stack.
        </div>
      </footer>
    </div>
  );
}

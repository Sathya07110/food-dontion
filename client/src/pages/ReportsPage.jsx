import React, { useEffect, useState } from 'react';
import { BarChart3, Download, Printer, Search, Leaf } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const REPORT_TYPES = [
  { id: 'daily', label: 'Daily Donation Report' },
  { id: 'monthly', label: 'Monthly Donation Report' },
  { id: 'donor-wise', label: 'Donor-wise Report' },
  { id: 'ngo-wise', label: 'NGO-wise Report' },
  { id: 'food-category', label: 'Food Category Report' },
  { id: 'pending', label: 'Pending Donation Report' },
  { id: 'completed-delivery', label: 'Completed Delivery Report' },
  { id: 'waste-reduction', label: 'Food Waste Reduction Report' },
];

export default function ReportsPage() {
  const { showToast } = useToast();
  const [activeType, setActiveType] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [report, setReport] = useState({ summary: {}, rows: [] });
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/reports/${activeType}`, {
        params: { startDate, endDate, category, search },
      });
      setReport(data);
    } catch {
      showToast('Failed to generate report', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [activeType, category]);

  const rows = report.rows || [];
  const columns = rows.length > 0 ? Object.keys(rows[0]).filter((k) => k !== 'monthKey') : [];

  const formatHeader = (key) =>
    key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (s) => s.toUpperCase());

  const formatCell = (val) => {
    if (val === null || val === undefined) return '-';
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
      return new Date(val).toLocaleString();
    }
    return String(val);
  };

  const exportCsv = () => {
    if (rows.length === 0) {
      showToast('No data to export', 'info');
      return;
    }
    const header = columns.map(formatHeader).join(',');
    const body = rows
      .map((r) =>
        columns
          .map((c) => `"${String(formatCell(r[c])).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodloop-${activeType}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported!');
  };

  const chartKey =
    activeType === 'daily'
      ? 'date'
      : activeType === 'monthly'
      ? 'month'
      : activeType === 'donor-wise'
      ? 'donorName'
      : activeType === 'ngo-wise'
      ? 'ngoName'
      : activeType === 'food-category' || activeType === 'waste-reduction'
      ? 'foodCategory'
      : null;

  const chartValueKey =
    activeType === 'ngo-wise'
      ? 'totalQuantityReceived'
      : activeType === 'waste-reduction'
      ? 'foodSavedKg'
      : 'totalQuantity';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#238636]" />
            Reports & Analytics Center
          </h2>
          <p className="text-sm text-[#4B6353] mt-0.5">
            Generate operational, compliance, and sustainability impact reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={exportCsv} className="btn-secondary">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => window.print()} className="btn-outline">
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            onClick={() => setActiveType(rt.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              activeType === rt.id
                ? 'bg-[#238636] text-white border-[#238636] shadow-xs'
                : 'bg-white text-[#314A39] border-[#E2E9E1] hover:bg-[#E7F5EA]'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 no-print">
        <div>
          <label className="label-text">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-field py-2"
          />
        </div>
        <div>
          <label className="label-text">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input-field py-2"
          />
        </div>
        <div>
          <label className="label-text">Food Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field py-2"
          >
            <option value="All">All Categories</option>
            <option value="Veg">Veg</option>
            <option value="Non-Veg">Non-Veg</option>
            <option value="Fruits">Fruits</option>
            <option value="Bakery">Bakery</option>
            <option value="Packaged Food">Packaged Food</option>
          </select>
        </div>
        <div>
          <label className="label-text">Search</label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2"
            />
          </div>
        </div>
        <div className="flex items-end">
          <button onClick={loadReport} className="btn-primary w-full py-2">
            Apply Filters
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(report.summary || {}).map(([k, v]) => (
          <div key={k} className="card p-4 bg-white">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#4B6353]">
              {formatHeader(k)}
            </p>
            <p className="text-2xl font-extrabold text-[#238636] mt-1">{v}</p>
          </div>
        ))}
      </div>

      {activeType === 'waste-reduction' && (
        <div className="card p-4 bg-[#E7F5EA] border-[#BEE5C5] flex items-center gap-3 text-sm text-[#1A6829]">
          <Leaf className="w-5 h-5 shrink-0" />
          <p>
            Sustainability Estimate: Every <strong>1 kg</strong> of rescued food prevents
            approximately <strong>2.5 kg of CO₂-equivalent</strong> greenhouse emissions from
            landfills.
          </p>
        </div>
      )}

      {/* Visual Chart for Summary Reports */}
      {chartKey && rows.length > 0 && (
        <div className="card p-5">
          <h3 className="font-bold text-sm text-[#162B1D] mb-4">
            {REPORT_TYPES.find((r) => r.id === activeType)?.label} — Visual Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E1" />
                <XAxis dataKey={chartKey} tick={{ fontSize: 11, fill: '#4B6353' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4B6353' }} />
                <Tooltip />
                <Bar dataKey={chartValueKey} fill="#238636" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Report Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-[#E2E9E1] flex items-center justify-between">
          <h3 className="font-bold text-base text-[#162B1D]">
            {REPORT_TYPES.find((r) => r.id === activeType)?.label}
          </h3>
          <span className="text-xs text-[#4B6353]">{rows.length} record(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3">
                    {formatHeader(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {loading ? (
                <tr>
                  <td colSpan={columns.length || 1} className="px-4 py-8 text-center text-[#4B6353]">
                    Generating report...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length || 1} className="px-4 py-8 text-center text-[#4B6353]">
                    No data available for the selected filters.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF9F5]">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-3 text-[#162B1D]">
                        {formatCell(row[col])}
                      </td>
                    ))}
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

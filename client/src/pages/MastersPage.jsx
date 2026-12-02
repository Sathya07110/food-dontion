import React, { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, Database } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const MASTER_CONFIGS = {
  users: {
    title: 'User Master',
    subtitle: 'Manage platform users, credentials, roles, and account status.',
    endpoint: '/masters/users',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role' },
      { key: 'phone', label: 'Phone' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', required: true },
      { name: 'email', label: 'Email Address', type: 'email', required: true },
      { name: 'password', label: 'Password (min 6 chars)', type: 'password', requiredOnCreate: true },
      { name: 'role', label: 'Role', type: 'select', options: ['Admin', 'Donor', 'NGO', 'Volunteer'], default: 'Donor' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'address', label: 'Address', type: 'text' },
      { name: 'isActive', label: 'Active Account', type: 'checkbox', default: true },
    ],
  },
  donors: {
    title: 'Donor Master',
    subtitle: 'Restaurants, hotels, event organizers, supermarkets, and individual donors.',
    endpoint: '/masters/donors',
    columns: [
      { key: 'donorName', label: 'Donor Name' },
      { key: 'donorType', label: 'Type' },
      { key: 'contactPerson', label: 'Contact Person' },
      { key: 'phone', label: 'Phone' },
      { key: 'city', label: 'City' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { name: 'donorName', label: 'Donor / Organization Name', type: 'text', required: true },
      {
        name: 'donorType',
        label: 'Donor Type',
        type: 'select',
        options: ['Restaurant', 'Hotel', 'Event Organizer', 'Supermarket', 'Individual'],
        default: 'Restaurant',
      },
      { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'text', required: true },
      { name: 'address', label: 'Address', type: 'text', required: true },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'isVerified', label: 'Verified Donor', type: 'checkbox', default: true },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
  },
  ngos: {
    title: 'NGO Master',
    subtitle: 'Registered NGOs, shelters, and community receivers.',
    endpoint: '/masters/ngos',
    columns: [
      { key: 'ngoName', label: 'NGO Name' },
      { key: 'registrationNumber', label: 'Reg. No' },
      { key: 'contactPerson', label: 'Contact Person' },
      { key: 'servingCapacity', label: 'Daily Capacity' },
      { key: 'city', label: 'City' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { name: 'ngoName', label: 'NGO Name', type: 'text', required: true },
      { name: 'registrationNumber', label: 'Registration Number', type: 'text', required: true },
      { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'text', required: true },
      { name: 'address', label: 'Address', type: 'text', required: true },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'servingCapacity', label: 'Serving Capacity (People/Day)', type: 'number', default: 100 },
      { name: 'focusArea', label: 'Focus Area', type: 'text', default: 'Community Hunger Relief' },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
  },
  volunteers: {
    title: 'Volunteer Master',
    subtitle: 'Manage pickup & delivery volunteers, vehicles, and live availability.',
    endpoint: '/masters/volunteers',
    columns: [
      { key: 'name', label: 'Volunteer Name' },
      { key: 'phone', label: 'Phone' },
      { key: 'vehicleType', label: 'Vehicle' },
      { key: 'serviceArea', label: 'Service Area' },
      { key: 'availabilityStatus', label: 'Availability', type: 'badge' },
    ],
    fields: [
      { name: 'name', label: 'Volunteer Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'text', required: true },
      {
        name: 'vehicleType',
        label: 'Vehicle Type',
        type: 'select',
        options: ['Bike', 'Scooter', 'Car', 'Van', 'Truck', 'On Foot'],
        default: 'Bike',
      },
      { name: 'vehicleNumber', label: 'Vehicle Number', type: 'text' },
      { name: 'serviceArea', label: 'Service Area', type: 'text' },
      {
        name: 'availabilityStatus',
        label: 'Availability Status',
        type: 'select',
        options: ['Available', 'On Duty', 'Offline'],
        default: 'Available',
      },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
  },
  categories: {
    title: 'Food Category Master',
    subtitle: 'Configure food categories, storage conditions, and shelf-life rules.',
    endpoint: '/masters/categories',
    columns: [
      { key: 'name', label: 'Category Name' },
      { key: 'storageType', label: 'Storage Type' },
      { key: 'shelfLifeHours', label: 'Shelf Life (hrs)' },
      { key: 'description', label: 'Description' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Category Name', type: 'text', required: true },
      {
        name: 'storageType',
        label: 'Storage Type',
        type: 'select',
        options: ['Hot', 'Refrigerated', 'Room Temperature', 'Frozen'],
        default: 'Room Temperature',
      },
      { name: 'shelfLifeHours', label: 'Recommended Shelf Life (Hours)', type: 'number', default: 24 },
      { name: 'color', label: 'Badge Hex Color', type: 'text', default: '#238636' },
      { name: 'description', label: 'Description', type: 'text' },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
  },
  locations: {
    title: 'Food Location Master',
    subtitle: 'Define collection hubs, city zones, and service areas.',
    endpoint: '/masters/locations',
    columns: [
      { key: 'city', label: 'City' },
      { key: 'zone', label: 'Zone' },
      { key: 'areaName', label: 'Area' },
      { key: 'pincode', label: 'Pincode' },
      { key: 'hubAddress', label: 'Hub Address' },
      { key: 'isActive', label: 'Status', type: 'bool' },
    ],
    fields: [
      { name: 'city', label: 'City', type: 'text', required: true },
      { name: 'zone', label: 'Zone', type: 'text', required: true },
      { name: 'areaName', label: 'Area Name', type: 'text', required: true },
      { name: 'pincode', label: 'Pincode', type: 'text' },
      { name: 'hubAddress', label: 'Hub Address', type: 'text' },
      { name: 'contactPhone', label: 'Hub Contact Phone', type: 'text' },
      { name: 'isActive', label: 'Active', type: 'checkbox', default: true },
    ],
  },
};

export default function MastersPage({ type }) {
  const config = MASTER_CONFIGS[type];
  const { user } = useAuth();
  const { showToast } = useToast();

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchRows = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(config.endpoint);
      setRows(data);
    } catch {
      showToast(`Failed to load ${config.title}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearch('');
    fetchRows();
  }, [type]);

  const openCreate = () => {
    const initial = {};
    config.fields.forEach((f) => {
      initial[f.name] = f.default !== undefined ? f.default : '';
    });
    setEditingRow(null);
    setFormData(initial);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    const initial = {};
    config.fields.forEach((f) => {
      if (f.type === 'password') {
        initial[f.name] = '';
      } else {
        initial[f.name] = row[f.name] !== undefined ? row[f.name] : f.default ?? '';
      }
    });
    setEditingRow(row);
    setFormData(initial);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { ...formData };
      if (editingRow && type === 'users' && !payload.password) {
        delete payload.password;
      }
      if (editingRow) {
        await api.put(`${config.endpoint}/${editingRow._id}`, payload);
        showToast(`${config.title} record updated!`);
      } else {
        await api.post(config.endpoint, payload);
        showToast(`${config.title} record created!`);
      }
      setModalOpen(false);
      fetchRows();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.delete(`${config.endpoint}/${id}`);
      showToast('Record deleted');
      fetchRows();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const filteredRows = rows.filter((row) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return config.columns.some((col) =>
      String(row[col.key] ?? '')
        .toLowerCase()
        .includes(q)
    );
  });

  const isAdmin = user?.role === 'Admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#162B1D] flex items-center gap-2">
            <Database className="w-6 h-6 text-[#238636]" />
            {config.title}
          </h2>
          <p className="text-sm text-[#4B6353] mt-0.5">{config.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B8F81] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 w-56"
            />
          </div>
          {isAdmin && (
            <button onClick={openCreate} className="btn-primary">
              <Plus className="w-4 h-4" /> Add New
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F5] text-xs uppercase text-[#4B6353] border-b border-[#E2E9E1]">
              <tr>
                {config.columns.map((col) => (
                  <th key={col.key} className="px-4 py-3">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3EE]">
              {loading ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-[#4B6353]">
                    Loading records...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-8 text-center text-[#4B6353]">
                    No records found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const canEditRow =
                    isAdmin ||
                    (type === 'volunteers' &&
                      row.userId &&
                      String(row.userId) === String(user?._id));
                  return (
                    <tr key={row._id} className="hover:bg-[#FAF9F5]">
                      {config.columns.map((col) => (
                        <td key={col.key} className="px-4 py-3">
                          {col.type === 'bool' ? (
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                row[col.key]
                                  ? 'bg-[#E7F5EA] text-[#1A6829]'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {row[col.key] ? 'Active' : 'Inactive'}
                            </span>
                          ) : col.type === 'badge' ? (
                            <StatusBadge status={row[col.key]} />
                          ) : (
                            <span className="text-[#162B1D] font-medium">
                              {row[col.key] ?? '-'}
                            </span>
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {canEditRow && (
                            <button
                              onClick={() => openEdit(row)}
                              className="p-1.5 rounded-lg border border-[#E2E9E1] text-[#238636] hover:bg-[#E7F5EA]"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(row._id)}
                              className="p-1.5 rounded-lg border border-[#E2E9E1] text-red-600 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-[#162B1D]">
                {editingRow ? `Edit ${config.title}` : `New ${config.title}`}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {config.fields.map((field) => {
                if (field.type === 'checkbox') {
                  return (
                    <label key={field.name} className="flex items-center gap-2.5 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={Boolean(formData[field.name])}
                        onChange={(e) =>
                          setFormData({ ...formData, [field.name]: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#238636]"
                      />
                      {field.label}
                    </label>
                  );
                }
                if (field.type === 'select') {
                  return (
                    <div key={field.name}>
                      <label className="label-text">{field.label}</label>
                      <select
                        value={formData[field.name] ?? field.default}
                        onChange={(e) =>
                          setFormData({ ...formData, [field.name]: e.target.value })
                        }
                        className="input-field"
                      >
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                return (
                  <div key={field.name}>
                    <label className="label-text">
                      {field.label}{' '}
                      {(field.required || (!editingRow && field.requiredOnCreate)) && '*'}
                    </label>
                    <input
                      type={field.type}
                      required={Boolean(field.required || (!editingRow && field.requiredOnCreate))}
                      value={formData[field.name] ?? ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [field.name]:
                            field.type === 'number' ? Number(e.target.value) : e.target.value,
                        })
                      }
                      placeholder={
                        editingRow && field.type === 'password'
                          ? 'Leave blank to keep unchanged'
                          : ''
                      }
                      className="input-field"
                    />
                  </div>
                );
              })}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
  Modal, StatusBadge, LoadingScreen, EmptyState,
  ConfirmDialog, useToast, InputField, SelectField
} from '../../components/common';
import { Plus, Users, Edit2, Trash2, Star, Search, Phone, Link2 } from 'lucide-react';

const STATUSES = ['Available', 'On Trip', 'Off Duty', 'Inactive'];
const LICENSE_TYPES = ['Class A', 'Class B', 'Class C', 'CDL', 'Commercial'];

const initialForm = {
  name: '', email: '', phone: '', licenseNumber: '', licenseExpiry: '',
  licenseType: 'Class B', status: 'Available', address: '', notes: ''
};

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(null);
  const [editDriver, setEditDriver] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [search, setSearch] = useState('');
  const { showToast, ToastComponent } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [driversRes, vehiclesRes] = await Promise.all([
        api.get('/drivers'),
        api.get('/vehicles', { params: { status: 'Available' } })
      ]);
      setDrivers(driversRes.data.data);
      setVehicles(vehiclesRes.data.data);
    } catch (err) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openModal = (driver = null) => {
    setEditDriver(driver);
    setForm(driver ? {
      name: driver.name,
      email: driver.email || '',
      phone: driver.phone,
      licenseNumber: driver.licenseNumber,
      licenseExpiry: driver.licenseExpiry?.split('T')[0] || '',
      licenseType: driver.licenseType,
      status: driver.status,
      address: driver.address || '',
      notes: driver.notes || ''
    } : initialForm);
    setModalOpen(true);
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editDriver) {
        await api.put(`/drivers/${editDriver._id}`, form);
        showToast('Driver updated successfully');
      } else {
        await api.post('/drivers', form);
        showToast('Driver added successfully');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignVehicle = async () => {
    setSaving(true);
    try {
      await api.put(`/drivers/${assignModal._id}/assign-vehicle`, { vehicleId: selectedVehicle || null });
      showToast('Vehicle assignment updated');
      setAssignModal(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Assignment failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/drivers/${deleteId}`);
      showToast('Driver deleted');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
      setDeleteId(null);
    }
  };

  const filtered = drivers.filter(d =>
    !search ||
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.licenseNumber.toLowerCase().includes(search.toLowerCase()) ||
    d.phone.includes(search)
  );

  if (loading) return <LoadingScreen message="Loading drivers..." />;

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Drivers</h1>
          <p className="text-slate-500 text-sm mt-1">{drivers.length} registered drivers</p>
        </div>
        <button className="btn-primary" onClick={() => openModal()}>
          <Plus size={18} />
          Add Driver
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Search drivers..." className="input-field pl-10"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUSES.map(s => {
          const count = drivers.filter(d => d.status === s).length;
          return (
            <div key={s} className="card p-4">
              <p className="text-2xl font-display font-bold text-white">{count}</p>
              <p className="text-xs text-slate-500 mt-1">{s}</p>
            </div>
          );
        })}
      </div>

      {/* Driver cards grid */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title="No drivers found"
            description="Add your first driver to get started"
            action={<button className="btn-primary" onClick={() => openModal()}><Plus size={16} />Add Driver</button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(driver => (
            <div key={driver._id} className="card hover:border-slate-700 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center text-indigo-400 font-bold text-lg">
                    {driver.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{driver.name}</h3>
                    <p className="text-xs text-slate-500 font-mono">{driver.licenseNumber}</p>
                  </div>
                </div>
                <StatusBadge status={driver.status} />
              </div>

              <div className="space-y-2 text-xs text-slate-500 mb-4">
                <div className="flex items-center gap-2">
                  <Phone size={12} className="flex-shrink-0" />
                  {driver.phone}
                </div>
                <div className="flex items-center gap-2">
                  <Star size={12} className="text-amber-400 flex-shrink-0" />
                  <span className="text-amber-400">{driver.rating?.toFixed(1)}</span>
                  <span>rating • {driver.totalTrips} trips</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-600">License:</span>
                  <span>{driver.licenseType}</span>
                  <span className="text-slate-700">•</span>
                  <span className={new Date(driver.licenseExpiry) < new Date() ? 'text-red-400' : ''}>
                    Exp: {driver.licenseExpiry ? new Date(driver.licenseExpiry).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                {driver.assignedVehicle && (
                  <div className="flex items-center gap-2">
                    <Link2 size={12} className="flex-shrink-0" />
                    <span className="text-indigo-400 font-mono">{driver.assignedVehicle.registrationNumber}</span>
                    <span>{driver.assignedVehicle.make} {driver.assignedVehicle.model}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-800">
                <button
                  className="flex-1 text-xs btn-secondary py-1.5 justify-center"
                  onClick={() => { setAssignModal(driver); setSelectedVehicle(driver.assignedVehicle?._id || ''); }}
                >
                  <Link2 size={13} />
                  Assign
                </button>
                <button className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  onClick={() => openModal(driver)}>
                  <Edit2 size={15} />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  onClick={() => setDeleteId(driver._id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editDriver ? 'Edit Driver' : 'Add New Driver'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <InputField label="Full Name *" name="name" value={form.name} onChange={handleChange} placeholder="John Smith" required />
            </div>
            <InputField label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" />
            <InputField label="Phone *" name="phone" value={form.phone} onChange={handleChange} placeholder="+1-555-0100" required />
            <InputField label="License Number *" name="licenseNumber" value={form.licenseNumber} onChange={handleChange}
              placeholder="DL-TX-123456" required disabled={!!editDriver} />
            <InputField label="License Expiry *" name="licenseExpiry" type="date" value={form.licenseExpiry} onChange={handleChange} required />
            <SelectField label="License Type" name="licenseType" value={form.licenseType} onChange={handleChange}
              options={LICENSE_TYPES.map(t => ({ value: t, label: t }))} />
            <SelectField label="Status" name="status" value={form.status} onChange={handleChange}
              options={STATUSES.map(s => ({ value: s, label: s }))} />
            <div className="col-span-2">
              <InputField label="Address" name="address" value={form.address} onChange={handleChange} placeholder="Driver's address" />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {editDriver ? 'Update Driver' : 'Add Driver'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Vehicle Modal */}
      <Modal isOpen={!!assignModal} onClose={() => setAssignModal(null)} title="Assign Vehicle" size="sm">
        <div className="space-y-4">
          <p className="text-slate-400 text-sm">Select a vehicle to assign to <strong className="text-white">{assignModal?.name}</strong></p>
          <select className="input-field" value={selectedVehicle} onChange={e => setSelectedVehicle(e.target.value)}>
            <option value="" className="bg-slate-800">— Unassign Vehicle —</option>
            {vehicles.map(v => (
              <option key={v._id} value={v._id} className="bg-slate-800">
                {v.registrationNumber} — {v.make} {v.model}
              </option>
            ))}
            {assignModal?.assignedVehicle && !vehicles.find(v => v._id === assignModal.assignedVehicle._id) && (
              <option value={assignModal.assignedVehicle._id} className="bg-slate-800">
                {assignModal.assignedVehicle.registrationNumber} (current)
              </option>
            )}
          </select>
          <div className="flex gap-3 justify-end">
            <button className="btn-secondary" onClick={() => setAssignModal(null)}>Cancel</button>
            <button className="btn-primary" onClick={handleAssignVehicle} disabled={saving}>
              {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Assign
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Driver"
        message="Are you sure you want to delete this driver? This action cannot be undone."
      />
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
  Modal, StatusBadge, LoadingScreen, EmptyState,
  ConfirmDialog, useToast, InputField, SelectField
} from '../../components/common';
import { Plus, Truck, Edit2, Trash2, MapPin, Search, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const VEHICLE_TYPES = ['Truck', 'Van', 'Bus', 'Car', 'Motorcycle', 'Trailer'];
const FUEL_TYPES = ['Diesel', 'Petrol', 'Electric', 'Hybrid', 'CNG'];
const STATUSES = ['Available', 'In Trip', 'Maintenance', 'Inactive'];

const initialForm = {
  registrationNumber: '', make: '', model: '', year: new Date().getFullYear(),
  type: 'Truck', capacity: '', status: 'Available', fuelType: 'Diesel',
  mileage: 0, notes: ''
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const { showToast, ToastComponent } = useToast();
  const { isAdmin } = useAuth();

  const fetchVehicles = useCallback(async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const { data } = await api.get('/vehicles', { params });
      setVehicles(data.data);
    } catch (err) {
      showToast('Failed to load vehicles', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const openModal = (vehicle = null) => {
    setEditVehicle(vehicle);
    setForm(vehicle ? {
      registrationNumber: vehicle.registrationNumber,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      type: vehicle.type,
      capacity: vehicle.capacity,
      status: vehicle.status,
      fuelType: vehicle.fuelType,
      mileage: vehicle.mileage || 0,
      notes: vehicle.notes || ''
    } : initialForm);
    setModalOpen(true);
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editVehicle) {
        await api.put(`/vehicles/${editVehicle._id}`, form);
        showToast('Vehicle updated successfully');
      } else {
        await api.post('/vehicles', form);
        showToast('Vehicle added successfully');
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/vehicles/${deleteId}`);
      showToast('Vehicle deleted');
      setDeleteId(null);
      fetchVehicles();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
      setDeleteId(null);
    }
  };

  const filtered = vehicles.filter(v =>
    !search ||
    v.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
    v.make.toLowerCase().includes(search.toLowerCase()) ||
    v.model.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingScreen message="Loading vehicles..." />;

  return (
    <div className="space-y-6">
      <ToastComponent />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Vehicles</h1>
          <p className="text-slate-500 text-sm mt-1">{vehicles.length} total vehicles in fleet</p>
        </div>
        <button className="btn-primary" onClick={() => openModal()}>
          <Plus size={18} />
          Add Vehicle
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search vehicles..."
            className="input-field pl-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field w-auto min-w-[160px]"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="" className="bg-slate-800">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="bg-slate-800">{s}</option>)}
        </select>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUSES.map(s => {
          const count = vehicles.filter(v => v.status === s).length;
          const colors = { Available: 'border-emerald-500/30 bg-emerald-500/5', 'In Trip': 'border-amber-500/30 bg-amber-500/5', Maintenance: 'border-red-500/30 bg-red-500/5', Inactive: 'border-slate-500/30 bg-slate-500/5' };
          return (
            <div key={s} className={`card border ${colors[s]} p-4`}>
              <p className="text-2xl font-display font-bold text-white">{count}</p>
              <p className="text-xs text-slate-500 mt-1">{s}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Truck}
            title="No vehicles found"
            description={search ? 'Try a different search term' : 'Add your first vehicle to get started'}
            action={!search && <button className="btn-primary" onClick={() => openModal()}><Plus size={16} />Add Vehicle</button>}
          />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header text-left">Registration</th>
                  <th className="table-header text-left">Vehicle</th>
                  <th className="table-header text-left">Type</th>
                  <th className="table-header text-left">Capacity</th>
                  <th className="table-header text-left">Driver</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-left">Location</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(v => (
                  <tr key={v._id} className="table-row">
                    <td className="table-cell font-mono font-medium text-indigo-400 text-xs">
                      {v.registrationNumber}
                    </td>
                    <td className="table-cell">
                      <div>
                        <p className="font-medium text-white text-sm">{v.make} {v.model}</p>
                        <p className="text-xs text-slate-500">{v.year} • {v.fuelType}</p>
                      </div>
                    </td>
                    <td className="table-cell text-slate-400">{v.type}</td>
                    <td className="table-cell text-slate-400">{v.capacity?.toLocaleString()} kg</td>
                    <td className="table-cell">
                      {v.assignedDriver ? (
                        <span className="text-sm text-slate-300">{v.assignedDriver.name}</span>
                      ) : (
                        <span className="text-xs text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td className="table-cell"><StatusBadge status={v.status} /></td>
                    <td className="table-cell">
                      {v.currentLocation?.address ? (
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={11} />
                          {v.currentLocation.address.split(',')[0]}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                          onClick={() => openModal(v)}
                          title="Edit"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          onClick={() => setDeleteId(v._id)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <InputField
                label="Registration Number *"
                name="registrationNumber"
                value={form.registrationNumber}
                onChange={handleChange}
                placeholder="e.g. TRK-001-XY"
                required
                disabled={!!editVehicle}
              />
            </div>
            <InputField label="Make *" name="make" value={form.make} onChange={handleChange} placeholder="e.g. Volvo" required />
            <InputField label="Model *" name="model" value={form.model} onChange={handleChange} placeholder="e.g. FH16" required />
            <InputField label="Year *" name="year" type="number" value={form.year} onChange={handleChange} min="1990" max="2030" required />
            <InputField label="Capacity (kg) *" name="capacity" type="number" value={form.capacity} onChange={handleChange} placeholder="e.g. 20000" required />
            <SelectField label="Type *" name="type" value={form.type} onChange={handleChange}
              options={VEHICLE_TYPES.map(t => ({ value: t, label: t }))} />
            <SelectField label="Fuel Type" name="fuelType" value={form.fuelType} onChange={handleChange}
              options={FUEL_TYPES.map(t => ({ value: t, label: t }))} />
            <SelectField label="Status" name="status" value={form.status} onChange={handleChange}
              options={STATUSES.map(s => ({ value: s, label: s }))} />
            <InputField label="Mileage (km)" name="mileage" type="number" value={form.mileage} onChange={handleChange} />
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              className="input-field min-h-[80px] resize-none"
              placeholder="Any additional notes..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
              {editVehicle ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message="Are you sure you want to delete this vehicle? This action cannot be undone."
      />
    </div>
  );
}

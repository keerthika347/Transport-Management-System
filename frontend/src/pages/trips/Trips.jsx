import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
  Modal, StatusBadge, LoadingScreen, EmptyState,
  ConfirmDialog, useToast, InputField, SelectField
} from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { Plus, Map, Edit2, Trash2, Search, Navigation, Route, Eye } from 'lucide-react';

const STATUSES = ['Scheduled', 'Ongoing', 'Completed', 'Cancelled'];

const initialForm = {
  vehicle: '', driver: '', startLocation: { address: '', latitude: 0, longitude: 0 },
  endLocation: { address: '', latitude: 0, longitude: 0 },
  distance: '', scheduledStart: '', scheduledEnd: '',
  cargoType: 'General', cargoWeight: '', passengerCount: 0,
  clientName: '', clientContact: '', notes: ''
};

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [editTrip, setEditTrip] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const { showToast, ToastComponent } = useToast();
  const { isOperator, isAdmin, user } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const [tripsRes, vehiclesRes, driversRes] = await Promise.all([
        api.get('/trips', { params }),
        api.get('/vehicles'),
        api.get('/drivers')
      ]);
      setTrips(tripsRes.data.data);
      setVehicles(vehiclesRes.data.data);
      setDrivers(driversRes.data.data);
    } catch (err) {
      showToast('Failed to load trips', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setForm(f => ({ ...f, [parent]: { ...f[parent], [child]: value } }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const openModal = (trip = null) => {
    setEditTrip(trip);
    if (trip) {
      setForm({
        vehicle: trip.vehicle?._id || '',
        driver: trip.driver?._id || '',
        startLocation: trip.startLocation,
        endLocation: trip.endLocation,
        distance: trip.distance,
        scheduledStart: trip.scheduledStart?.slice(0, 16) || '',
        scheduledEnd: trip.scheduledEnd?.slice(0, 16) || '',
        cargoType: trip.cargoType || 'General',
        cargoWeight: trip.cargoWeight || '',
        passengerCount: trip.passengerCount || 0,
        clientName: trip.clientName || '',
        clientContact: trip.clientContact || '',
        notes: trip.notes || ''
      });
    } else {
      setForm(initialForm);
    }
    setModalOpen(true);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTrip) {
        await api.put(`/trips/${editTrip._id}`, form);
        showToast('Trip updated successfully');
      } else {
        await api.post('/trips', form);
        showToast('Trip created successfully');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (tripId, status) => {
    try {
      await api.put(`/trips/${tripId}`, { status });
      showToast(`Trip marked as ${status}`);
      fetchData();
      if (detailModal?._id === tripId) setDetailModal(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/trips/${deleteId}`);
      showToast('Trip deleted');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
      setDeleteId(null);
    }
  };

  const filtered = trips.filter(t =>
    !search ||
    t.tripNumber?.toLowerCase().includes(search.toLowerCase()) ||
    t.startLocation?.address?.toLowerCase().includes(search.toLowerCase()) ||
    t.endLocation?.address?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingScreen message="Loading trips..." />;

  const availableVehicles = vehicles.filter(v => v.status === 'Available' || v.status === 'In Trip');
  const availableDrivers = drivers.filter(d => d.status === 'Available' || d.status === 'On Trip');

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Trips</h1>
          <p className="text-slate-500 text-sm mt-1">{trips.length} total trips</p>
        </div>
        {isOperator && (
          <button className="btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Create Trip
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" placeholder="Search trips..." className="input-field pl-10"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-auto min-w-[160px]" value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}>
          <option value="" className="bg-slate-800">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s} className="bg-slate-800">{s}</option>)}
        </select>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUSES.map(s => (
          <div key={s} className="card p-4">
            <p className="text-2xl font-display font-bold text-white">
              {trips.filter(t => t.status === s).length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{s}</p>
          </div>
        ))}
      </div>

      {/* Trips table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Map}
            title="No trips found"
            description="Create a new trip to get started"
            action={isOperator && <button className="btn-primary" onClick={() => openModal()}><Plus size={16} />Create Trip</button>}
          />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header text-left">Trip #</th>
                  <th className="table-header text-left">Route</th>
                  <th className="table-header text-left">Vehicle</th>
                  <th className="table-header text-left">Driver</th>
                  <th className="table-header text-left">Distance</th>
                  <th className="table-header text-left">Fare</th>
                  <th className="table-header text-left">Scheduled</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(trip => (
                  <tr key={trip._id} className="table-row">
                    <td className="table-cell font-mono text-indigo-400 text-xs">{trip.tripNumber}</td>
                    <td className="table-cell max-w-[200px]">
                      <div className="text-xs">
                        <p className="text-white truncate">{trip.startLocation?.address}</p>
                        <p className="text-slate-500 truncate">→ {trip.endLocation?.address}</p>
                      </div>
                    </td>
                    <td className="table-cell text-xs text-slate-400">
                      {trip.vehicle?.registrationNumber || '—'}
                    </td>
                    <td className="table-cell text-xs">{trip.driver?.name || '—'}</td>
                    <td className="table-cell text-xs text-slate-400">{trip.distance} km</td>
                    <td className="table-cell text-xs text-emerald-400 font-medium">
                      ${trip.fare?.toLocaleString()}
                    </td>
                    <td className="table-cell text-xs text-slate-400">
                      {trip.scheduledStart ? new Date(trip.scheduledStart).toLocaleDateString() : '—'}
                    </td>
                    <td className="table-cell"><StatusBadge status={trip.status} /></td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                          onClick={() => setDetailModal(trip)} title="View">
                          <Eye size={15} />
                        </button>
                        {isOperator && trip.status === 'Scheduled' && (
                          <button className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            onClick={() => openModal(trip)} title="Edit">
                            <Edit2 size={15} />
                          </button>
                        )}
                        {isOperator && trip.status !== 'Ongoing' && (
                          <button className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            onClick={() => setDeleteId(trip._id)} title="Delete">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editTrip ? 'Edit Trip' : 'Create New Trip'} size="xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Vehicle *</label>
              <select name="vehicle" className="input-field" value={form.vehicle}
                onChange={handleChange} required>
                <option value="" className="bg-slate-800">Select vehicle...</option>
                {vehicles.filter(v => v.status !== 'Maintenance' && v.status !== 'Inactive').map(v => (
                  <option key={v._id} value={v._id} className="bg-slate-800">
                    {v.registrationNumber} — {v.make} {v.model} ({v.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Driver *</label>
              <select name="driver" className="input-field" value={form.driver}
                onChange={handleChange} required>
                <option value="" className="bg-slate-800">Select driver...</option>
                {drivers.filter(d => d.status !== 'Inactive').map(d => (
                  <option key={d._id} value={d._id} className="bg-slate-800">
                    {d.name} — {d.licenseNumber} ({d.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField label="Origin *" name="startLocation.address" value={form.startLocation.address}
              onChange={handleChange} placeholder="e.g. New York, NY" required />
            <InputField label="Destination *" name="endLocation.address" value={form.endLocation.address}
              onChange={handleChange} placeholder="e.g. Boston, MA" required />
            <InputField label="Distance (km) *" name="distance" type="number" value={form.distance}
              onChange={handleChange} placeholder="e.g. 346" required min="1" />
            <InputField label="Cargo Type" name="cargoType" value={form.cargoType} onChange={handleChange} placeholder="General" />
            <InputField label="Scheduled Start *" name="scheduledStart" type="datetime-local"
              value={form.scheduledStart} onChange={handleChange} required />
            <InputField label="Scheduled End" name="scheduledEnd" type="datetime-local"
              value={form.scheduledEnd} onChange={handleChange} />
            <InputField label="Client Name" name="clientName" value={form.clientName} onChange={handleChange} />
            <InputField label="Client Contact" name="clientContact" value={form.clientContact} onChange={handleChange} />
          </div>

          {form.distance > 0 && (
            <div className="bg-indigo-600/10 border border-indigo-600/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Route size={16} className="text-indigo-400" />
                <span className="text-sm font-medium text-indigo-400">Route Optimization Preview</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Original Distance</p>
                  <p className="text-white font-semibold">{form.distance} km</p>
                </div>
                <div>
                  <p className="text-slate-500">Optimized Distance</p>
                  <p className="text-emerald-400 font-semibold">{(form.distance * 0.92).toFixed(1)} km</p>
                </div>
                <div>
                  <p className="text-slate-500">Est. Fare</p>
                  <p className="text-white font-semibold">${(500 + form.distance * 15).toFixed(0)}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {editTrip ? 'Update Trip' : 'Create Trip'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Trip Details" size="lg">
        {detailModal && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-indigo-400 text-lg font-bold">{detailModal.tripNumber}</span>
              <StatusBadge status={detailModal.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <div>
                  <p className="text-slate-500 text-xs mb-1">Origin</p>
                  <p className="text-white flex items-center gap-1">
                    <Navigation size={13} className="text-emerald-400" />
                    {detailModal.startLocation?.address}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Destination</p>
                  <p className="text-white flex items-center gap-1">
                    <Navigation size={13} className="text-red-400" />
                    {detailModal.endLocation?.address}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Vehicle</p>
                  <p className="text-white">{detailModal.vehicle?.registrationNumber} — {detailModal.vehicle?.make} {detailModal.vehicle?.model}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Driver</p>
                  <p className="text-white">{detailModal.driver?.name}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-slate-500 text-xs mb-1">Distance</p>
                  <p className="text-white">{detailModal.distance} km</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Fare</p>
                  <p className="text-emerald-400 font-semibold">${detailModal.fare?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Scheduled Start</p>
                  <p className="text-white">{new Date(detailModal.scheduledStart).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Cargo</p>
                  <p className="text-white">{detailModal.cargoType}</p>
                </div>
              </div>
            </div>

            {detailModal.optimizedRoute && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <p className="text-emerald-400 font-medium text-sm mb-2 flex items-center gap-2">
                  <Route size={14} />
                  Optimized Route Details
                </p>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500">Optimized Distance</p>
                    <p className="text-white font-semibold">{detailModal.optimizedRoute.distance} km</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Time Saved</p>
                    <p className="text-emerald-400 font-semibold">{detailModal.optimizedRoute.savings} km shorter</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Via</p>
                    <p className="text-white font-semibold">{detailModal.optimizedRoute.waypoints?.[0]}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Status actions */}
            {isOperator && (
              <div className="flex gap-2 pt-2 border-t border-slate-800">
                {detailModal.status === 'Scheduled' && (
                  <button className="btn-primary flex-1 justify-center"
                    onClick={() => updateStatus(detailModal._id, 'Ongoing')}>
                    Start Trip
                  </button>
                )}
                {detailModal.status === 'Ongoing' && (
                  <button className="btn-primary flex-1 justify-center bg-emerald-600 hover:bg-emerald-500"
                    onClick={() => updateStatus(detailModal._id, 'Completed')}>
                    Complete Trip
                  </button>
                )}
                {(detailModal.status === 'Scheduled') && (
                  <button className="btn-danger flex-1 justify-center"
                    onClick={() => updateStatus(detailModal._id, 'Cancelled')}>
                    Cancel Trip
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Trip"
        message="Are you sure you want to delete this trip? The associated payment record will also be removed."
      />
    </div>
  );
}

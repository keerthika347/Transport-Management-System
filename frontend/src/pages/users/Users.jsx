import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Modal, StatusBadge, LoadingScreen, EmptyState,
  ConfirmDialog, useToast, InputField, SelectField
} from '../../components/common';
import { UserCog, Edit2, Trash2, ToggleLeft, ToggleRight, Search, Shield, Plus } from 'lucide-react';

const ROLES = ['admin', 'operator', 'driver'];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'operator' });
  const [saving, setSaving] = useState(false);
  const { showToast, ToastComponent } = useToast();

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.data);
    } catch (err) {
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleEdit = (user) => {
    setEditModal(user);
    setForm({ name: user.name, email: user.email, phone: user.phone || '', role: user.role });
  };

  const handleUpdate = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/users/${editModal._id}`, form);
      showToast('User updated successfully');
      setEditModal(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (userId) => {
    try {
      const { data } = await api.put(`/users/${userId}/toggle-status`);
      showToast(data.message);
      fetchUsers();
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/users/${deleteId}`);
      showToast('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
      setDeleteId(null);
    }
  };

  const filtered = users.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleColors = {
    admin: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
    operator: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
    driver: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
  };

  if (loading) return <LoadingScreen message="Loading users..." />;

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="text-slate-500 text-sm mt-1">{users.length} total users in system</p>
        </div>
      </div>

      {/* Role summary */}
      <div className="grid grid-cols-3 gap-4">
        {ROLES.map(role => (
          <div key={role} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className={role === 'admin' ? 'text-purple-400' : role === 'operator' ? 'text-blue-400' : 'text-emerald-400'} />
              <span className="text-xs text-slate-500 capitalize">{role}s</span>
            </div>
            <p className="text-3xl font-display font-bold text-white">
              {users.filter(u => u.role === role).length}
            </p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="text" placeholder="Search users..." className="input-field pl-10"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={UserCog} title="No users found" description="Try a different search term" />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header text-left">User</th>
                  <th className="table-header text-left">Email</th>
                  <th className="table-header text-left">Phone</th>
                  <th className="table-header text-left">Role</th>
                  <th className="table-header text-left">Joined</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => (
                  <tr key={user._id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600/20 border border-indigo-600/30 rounded-lg flex items-center justify-center text-indigo-400 font-bold text-sm">
                          {user.name.charAt(0)}
                        </div>
                        <span className="font-medium text-white text-sm">{user.name}</span>
                      </div>
                    </td>
                    <td className="table-cell text-slate-400 text-sm">{user.email}</td>
                    <td className="table-cell text-slate-400 text-sm">{user.phone || '—'}</td>
                    <td className="table-cell">
                      <span className={`badge ${roleColors[user.role]}`}>{user.role}</span>
                    </td>
                    <td className="table-cell text-xs text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="table-cell">
                      <span className={`badge ${user.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                          onClick={() => handleEdit(user)} title="Edit">
                          <Edit2 size={15} />
                        </button>
                        {user.role !== 'admin' && (
                          <>
                            <button
                              className={`p-1.5 rounded-lg transition-colors ${user.isActive
                                ? 'text-emerald-400 hover:text-red-400 hover:bg-red-500/10'
                                : 'text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10'}`}
                              onClick={() => toggleStatus(user._id)}
                              title={user.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {user.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                            </button>
                            <button className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              onClick={() => setDeleteId(user._id)} title="Delete">
                              <Trash2 size={15} />
                            </button>
                          </>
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

      {/* Edit Modal */}
      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title="Edit User" size="sm">
        <form onSubmit={handleUpdate} className="space-y-4">
          <InputField label="Full Name *" name="name" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} required />
          <InputField label="Email *" name="email" type="email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <InputField label="Phone" name="phone" value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })} />
          <SelectField label="Role" name="role" value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
            options={ROLES.map(r => ({ value: r, label: r.charAt(0).toUpperCase() + r.slice(1) }))} />
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Update User
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
      />
    </div>
  );
}

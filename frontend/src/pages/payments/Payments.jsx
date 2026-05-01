import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { Modal, StatusBadge, LoadingScreen, EmptyState, useToast, SelectField } from '../../components/common';
import { CreditCard, TrendingUp, Clock, CheckCircle, Eye, Download } from 'lucide-react';

const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded', 'Partially Paid'];
const PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'Online', 'Cheque'];

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [saving, setSaving] = useState(false);
  const { showToast, ToastComponent } = useToast();

  const fetchPayments = useCallback(async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const { data } = await api.get('/payments', { params });
      setPayments(data.data);
      setTotalRevenue(data.totalRevenue);
      setPendingAmount(data.pendingAmount);
    } catch (err) {
      showToast('Failed to load payments', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const updatePaymentStatus = async (id, status, method) => {
    setSaving(true);
    try {
      await api.put(`/payments/${id}`, { status, paymentMethod: method });
      showToast('Payment updated successfully');
      fetchPayments();
      if (detailModal?._id === id) {
        const { data } = await api.get(`/payments/${id}`);
        setDetailModal(data.data);
      }
    } catch (err) {
      showToast('Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading payments..." />;

  const paidCount = payments.filter(p => p.status === 'Paid').length;
  const pendingCount = payments.filter(p => p.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <ToastComponent />

      <div>
        <h1 className="page-title">Payments</h1>
        <p className="text-slate-500 text-sm mt-1">{payments.length} total transactions</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-emerald-600/20 rounded-xl flex items-center justify-center">
              <TrendingUp size={18} className="text-emerald-400" />
            </div>
            <span className="text-sm text-slate-500">Total Revenue</span>
          </div>
          <p className="text-3xl font-display font-bold text-white">
            ${totalRevenue.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">{paidCount} paid transactions</p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-amber-600/20 rounded-xl flex items-center justify-center">
              <Clock size={18} className="text-amber-400" />
            </div>
            <span className="text-sm text-slate-500">Pending Amount</span>
          </div>
          <p className="text-3xl font-display font-bold text-white">
            ${pendingAmount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">{pendingCount} pending transactions</p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-indigo-600/20 rounded-xl flex items-center justify-center">
              <CreditCard size={18} className="text-indigo-400" />
            </div>
            <span className="text-sm text-slate-500">Collection Rate</span>
          </div>
          <p className="text-3xl font-display font-bold text-white">
            {payments.length > 0 ? Math.round((paidCount / payments.length) * 100) : 0}%
          </p>
          <p className="text-xs text-slate-500 mt-1">{paidCount} of {payments.length} collected</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <select className="input-field w-auto min-w-[180px]" value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}>
          <option value="" className="bg-slate-800">All Statuses</option>
          {PAYMENT_STATUSES.map(s => <option key={s} value={s} className="bg-slate-800">{s}</option>)}
        </select>
      </div>

      {/* Payments table */}
      {payments.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CreditCard}
            title="No payments found"
            description="Payments are created automatically when trips are created"
          />
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header text-left">Invoice #</th>
                  <th className="table-header text-left">Trip</th>
                  <th className="table-header text-left">Client</th>
                  <th className="table-header text-left">Amount</th>
                  <th className="table-header text-left">Method</th>
                  <th className="table-header text-left">Due Date</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment._id} className="table-row">
                    <td className="table-cell font-mono text-xs text-indigo-400">
                      {payment.invoiceNumber}
                    </td>
                    <td className="table-cell text-xs">
                      <p className="text-white font-mono">{payment.trip?.tripNumber}</p>
                      <p className="text-slate-500 truncate max-w-[150px]">
                        {payment.trip?.startLocation?.address} → {payment.trip?.endLocation?.address}
                      </p>
                    </td>
                    <td className="table-cell text-xs">
                      <p className="text-white">{payment.clientName || '—'}</p>
                      {payment.clientContact && <p className="text-slate-500">{payment.clientContact}</p>}
                    </td>
                    <td className="table-cell">
                      <span className="text-white font-semibold text-sm">
                        ${payment.totalAmount?.toLocaleString()}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-slate-400">{payment.paymentMethod}</td>
                    <td className="table-cell text-xs text-slate-400">
                      {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : '—'}
                      {payment.dueDate && new Date(payment.dueDate) < new Date() && payment.status === 'Pending' && (
                        <span className="ml-1 text-red-400">(Overdue)</span>
                      )}
                    </td>
                    <td className="table-cell"><StatusBadge status={payment.status} /></td>
                    <td className="table-cell text-right">
                      <button
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        onClick={() => setDetailModal(payment)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Payment Details" size="md">
        {detailModal && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Invoice</p>
                <p className="font-mono font-bold text-indigo-400 text-xl">{detailModal.invoiceNumber}</p>
              </div>
              <StatusBadge status={detailModal.status} />
            </div>

            {/* Trip info */}
            {detailModal.trip && (
              <div className="bg-slate-800/50 rounded-xl p-4 space-y-2 text-sm">
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Trip Details</p>
                <p className="text-white font-mono">{detailModal.trip.tripNumber}</p>
                <p className="text-slate-400">
                  {detailModal.trip.startLocation?.address} → {detailModal.trip.endLocation?.address}
                </p>
                {detailModal.trip.vehicle && (
                  <p className="text-slate-400">{detailModal.trip.vehicle.registrationNumber} • {detailModal.trip.driver?.name}</p>
                )}
              </div>
            )}

            {/* Amount breakdown */}
            <div className="space-y-2 text-sm">
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Fare Breakdown</p>
              {[
                { label: 'Base Fare', amount: detailModal.baseFare },
                { label: 'Distance Charge', amount: detailModal.distanceCharge },
                ...(detailModal.additionalCharges ? [{ label: 'Additional', amount: detailModal.additionalCharges }] : []),
                ...(detailModal.discount ? [{ label: 'Discount', amount: -detailModal.discount }] : []),
                ...(detailModal.tax ? [{ label: 'Tax', amount: detailModal.tax }] : []),
              ].map(item => (
                <div key={item.label} className="flex justify-between text-slate-400">
                  <span>{item.label}</span>
                  <span className={item.amount < 0 ? 'text-emerald-400' : ''}>${Math.abs(item.amount).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-white pt-2 border-t border-slate-700">
                <span>Total</span>
                <span className="text-xl">${detailModal.totalAmount?.toLocaleString()}</span>
              </div>
            </div>

            {/* Update payment */}
            {detailModal.status !== 'Paid' && detailModal.status !== 'Refunded' && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <p className="text-slate-400 text-sm font-medium">Mark as Paid</p>
                <div className="flex gap-2">
                  {PAYMENT_METHODS.map(method => (
                    <button
                      key={method}
                      className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 
                        text-slate-400 hover:text-white rounded-lg transition-colors"
                      onClick={() => updatePaymentStatus(detailModal._id, 'Paid', method)}
                      disabled={saving}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {detailModal.paidAt && (
              <p className="text-xs text-slate-500">
                Paid on {new Date(detailModal.paidAt).toLocaleString()} via {detailModal.paymentMethod}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

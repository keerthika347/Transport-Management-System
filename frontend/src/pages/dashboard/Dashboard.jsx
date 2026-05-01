import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LoadingScreen, StatusBadge } from '../../components/common';
import {
  Truck, Users, Map, CreditCard, TrendingUp, Activity,
  CheckCircle2, Clock, AlertTriangle, ArrowUpRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StatCard = ({ icon: Icon, label, value, sub, color, trend }) => (
  <div className="stat-card">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
        <Icon size={20} className="text-white" />
      </div>
      {trend !== undefined && (
        <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
          <ArrowUpRight size={12} />
          {trend}%
        </span>
      )}
    </div>
    <div>
      <p className="text-3xl font-display font-bold text-white mb-0.5">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-slate-400 text-xs mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-white font-semibold text-sm">
            ${p.value?.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen message="Loading dashboard..." />;
  if (!stats) return <div className="text-slate-500">Failed to load dashboard</div>;

  const revenueData = stats.monthlyRevenue?.map(m => ({
    month: MONTH_NAMES[(m._id.month || 1) - 1],
    revenue: m.revenue,
    count: m.count
  })) || [];

  const PIE_COLORS = ['#10B981', '#F59E0B', '#EF4444', '#6366F1'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Welcome back, <span className="text-slate-300 font-medium">{user?.name}</span>
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Truck}
          label="Total Vehicles"
          value={stats.vehicles?.total || 0}
          sub={`${stats.vehicles?.available || 0} available`}
          color="bg-indigo-600"
        />
        <StatCard
          icon={Users}
          label="Total Drivers"
          value={stats.drivers?.total || 0}
          sub={`${stats.drivers?.active || 0} active`}
          color="bg-blue-600"
        />
        <StatCard
          icon={Map}
          label="Total Trips"
          value={stats.trips?.total || 0}
          sub={`${stats.trips?.ongoing || 0} ongoing`}
          color="bg-amber-600"
        />
        <StatCard
          icon={CreditCard}
          label="Total Revenue"
          value={`$${(stats.revenue?.total || 0).toLocaleString()}`}
          sub={`$${(stats.revenue?.pending || 0).toLocaleString()} pending`}
          color="bg-emerald-600"
          trend={12}
        />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Scheduled', value: stats.trips?.scheduled || 0, icon: Clock, color: 'text-blue-400' },
          { label: 'Ongoing', value: stats.trips?.ongoing || 0, icon: Activity, color: 'text-amber-400' },
          { label: 'Completed', value: stats.trips?.completed || 0, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'In Maintenance', value: stats.vehicles?.maintenance || 0, icon: AlertTriangle, color: 'text-red-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4">
            <Icon size={22} className={color} />
            <div>
              <p className="text-2xl font-display font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Area Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="section-title">Revenue Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Monthly revenue for past 6 months</p>
            </div>
            <TrendingUp size={20} className="text-emerald-400" />
          </div>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2}
                  fill="url(#revenueGrad)" dot={{ fill: '#6366F1', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-slate-600">No revenue data yet</div>
          )}
        </div>

        {/* Vehicle Status Pie */}
        <div className="card">
          <h3 className="section-title mb-1">Vehicle Status</h3>
          <p className="text-xs text-slate-500 mb-6">Current fleet distribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={stats.vehicleStatusData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {stats.vehicleStatusData?.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#94a3b8' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {stats.vehicleStatusData?.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-xs text-slate-400">{item.name}</span>
                </div>
                <span className="text-xs font-medium text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent trips table */}
      <div className="card">
        <h3 className="section-title mb-6">Recent Trips</h3>
        {stats.recentTrips?.length > 0 ? (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header text-left">Trip #</th>
                  <th className="table-header text-left">Route</th>
                  <th className="table-header text-left">Vehicle</th>
                  <th className="table-header text-left">Driver</th>
                  <th className="table-header text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTrips.map(trip => (
                  <tr key={trip._id} className="table-row">
                    <td className="table-cell font-mono text-indigo-400">{trip.tripNumber}</td>
                    <td className="table-cell">
                      <span className="text-slate-400 text-xs">{trip.startLocation?.address}</span>
                      <span className="text-slate-600 mx-2">→</span>
                      <span className="text-slate-400 text-xs">{trip.endLocation?.address}</span>
                    </td>
                    <td className="table-cell text-slate-400 text-xs">
                      {trip.vehicle?.registrationNumber}
                    </td>
                    <td className="table-cell text-xs">{trip.driver?.name}</td>
                    <td className="table-cell">
                      <StatusBadge status={trip.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-500 text-sm">No trips yet</p>
        )}
      </div>
    </div>
  );
}

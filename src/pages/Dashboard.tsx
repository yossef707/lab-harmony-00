import React from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Users, FlaskConical, CheckCircle, TrendingUp, ClipboardList, Stethoscope, Package, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { patients, visits, tests, categories, inventory } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  const todayVisits = visits.filter(v => v.visitDate.startsWith(today));
  const todayPatients = new Set(todayVisits.map(v => v.patientId)).size;
  const todayTests = todayVisits.reduce((sum, v) => sum + v.tests.length, 0);
  const completedToday = todayVisits.filter(v => v.status === 'completed').length;
  const totalRevenue = todayVisits.reduce((sum, v) => sum + v.totalAmount, 0);

  const lowStock = inventory.filter(i => i.quantity <= i.minQuantity);

  // Weekly stats
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayVisits = visits.filter(v => v.visitDate.startsWith(dateStr));
    return {
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      patients: new Set(dayVisits.map(v => v.patientId)).size,
      tests: dayVisits.reduce((s, v) => s + v.tests.length, 0),
    };
  });

  // Category distribution
  const catData = categories.map(c => ({
    name: c.name,
    value: visits.reduce((sum, v) => sum + v.tests.filter(t => {
      const test = tests.find(tt => tt.id === t.testId);
      return test?.categoryId === c.id;
    }).length, 0),
    color: c.color,
  })).filter(c => c.value > 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#06b6d4'];

  const stats = [
    { label: 'Patients Today', value: todayPatients, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Tests Requested', value: todayTests, icon: FlaskConical, color: 'text-accent', bg: 'bg-accent/10' },
    { label: 'Completed', value: completedToday, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Revenue Today', value: `$${totalRevenue}`, icon: TrendingUp, color: 'text-warning', bg: 'bg-warning/10' },
  ];

  const quickActions = [
    { label: 'Register Patient', icon: Users, path: '/patients' },
    { label: 'New Visit', icon: ClipboardList, path: '/visits' },
    { label: 'Test Request', icon: FlaskConical, path: '/test-request' },
    { label: 'Doctors', icon: Stethoscope, path: '/doctors' },
    { label: 'Inventory', icon: Package, path: '/inventory' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome with user profile */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {user?.photo ? (
            <img src={user.photo} alt="" className="w-14 h-14 rounded-full object-cover border-2 border-primary/30 shadow-sm" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl shadow-sm">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
          )}
          <div>
            <h1 className="page-header">Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Welcome back, <span className="font-semibold text-foreground">{user?.fullName}</span></p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center`}>
              <s.icon className={`w-6 h-6 ${s.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold font-heading text-foreground">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Chart */}
        <div className="bg-card rounded-xl border border-border/50 p-5">
          <h3 className="font-heading font-semibold text-foreground mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Bar dataKey="patients" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Patients" />
              <Bar dataKey="tests" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name="Tests" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="bg-card rounded-xl border border-border/50 p-5">
          <h3 className="font-heading font-semibold text-foreground mb-4">Tests by Category</h3>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                  {catData.map((entry, i) => (
                    <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No test data yet</div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-heading font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map(a => (
            <button
              key={a.label}
              onClick={() => navigate(a.path)}
              className="stat-card flex flex-col items-center gap-2 py-4 cursor-pointer hover:border-primary/30"
            >
              <a.icon className="w-6 h-6 text-primary" />
              <span className="text-sm font-medium text-foreground">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4">
          <h3 className="font-heading font-semibold text-warning mb-2">⚠️ Low Stock Alert</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStock.map(item => (
              <div key={item.id} className="text-sm text-foreground">
                <span className="font-medium">{item.name}</span>: {item.quantity} {item.unit} remaining (min: {item.minQuantity})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

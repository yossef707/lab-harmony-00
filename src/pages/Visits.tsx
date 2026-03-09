import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Eye, ClipboardList } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Visits() {
  const { patients, visits, addVisit, doctors } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [doctor, setDoctor] = useState('');

  const filtered = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => v.patient?.name.toLowerCase().includes(search.toLowerCase()) || false)
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const handleNewVisit = () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }
    const visit = addVisit({
      patientId: selectedPatient,
      visitDate: new Date().toISOString(),
      referringDoctor: doctor,
      tests: [],
      totalAmount: 0,
      paid: false,
      status: 'pending',
    });
    toast.success('Visit created');
    setShowNew(false);
    setSelectedPatient('');
    setDoctor('');
    navigate(`/test-request?visitId=${visit.id}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">Visits</h1>
        <Button onClick={() => setShowNew(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Visit
        </Button>
      </div>

      {showNew && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <h2 className="font-heading font-semibold mb-4">Create New Visit</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground">Patient *</label>
              <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Referring Doctor</label>
              <select value={doctor} onChange={e => setDoctor(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleNewVisit}>Create & Add Tests</Button>
            <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search visits..." className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Patient</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Doctor</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Tests</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Total</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No visits found</td></tr>
              ) : filtered.map(v => (
                <tr key={v.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium text-foreground">{v.patient?.name || 'Unknown'}</td>
                  <td className="p-3 text-foreground">{new Date(v.visitDate).toLocaleDateString()}</td>
                  <td className="p-3 text-foreground">{v.referringDoctor || '-'}</td>
                  <td className="p-3 text-foreground">{v.tests.length}</td>
                  <td className="p-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      v.status === 'completed' ? 'bg-success/10 text-success' :
                      v.status === 'in_progress' ? 'bg-warning/10 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>{v.status}</span>
                  </td>
                  <td className="p-3 font-medium text-foreground">${v.totalAmount}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => navigate(`/test-request?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-primary/10 text-primary" title="Add tests">
                        <ClipboardList className="w-4 h-4" />
                      </button>
                      <button onClick={() => navigate(`/results?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-accent/10 text-accent" title="View results">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

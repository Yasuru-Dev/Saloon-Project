'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Loader2, Calendar, ShieldAlert, 
  Info, Save, X, AlertTriangle, CheckCircle
} from 'lucide-react';

interface Holiday {
  id: string;
  date: string;
  description: string;
  isBlocked: boolean;
}

export default function HolidaysAdminPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [isBlocked, setIsBlocked] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const fetchHolidays = async () => {
    try {
      const res = await fetch('/api/admin/holidays');
      if (res.ok) {
        const data = await res.json();
        setHolidays(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!date) {
      setStatusMsg({ type: 'error', text: 'Date is required.' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/holidays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, description, isBlocked })
      });

      if (res.ok) {
        setDate('');
        setDescription('');
        setStatusMsg({ type: 'success', text: 'Date blocked successfully!' });
        fetchHolidays();
      } else {
        const err = await res.json();
        setStatusMsg({ type: 'error', text: err.error || 'Failed to block date.' });
      }
    } catch (err) {
      console.error(err);
      setStatusMsg({ type: 'error', text: 'Error blocking date.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this date block? Clients will be able to book this date again.')) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/holidays?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setHolidays(prev => prev.filter(h => h.id !== id));
      }
    } catch (e) {
      console.error(e);
      alert('Failed to remove date block.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 text-gold animate-spin" />
          <p className="text-xs text-muted-text">Opening holidays scheduler...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide">Holidays & Schedule</h1>
        <p className="text-xs text-muted-text mt-1">Block calendar dates, mark custom holidays, or close the booking scheduler for private events.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Form Panel (Left) */}
        <div className="lg:col-span-4">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full relative overflow-hidden">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3 flex items-center space-x-2">
              <ShieldAlert className="h-4.5 w-4.5 text-gold" />
              <span>Block Date Block</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Select Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/80" />
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#121622] border border-glass-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold cursor-pointer"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Reason / Description</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Christmas Day, Salon Renovation..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold resize-none"
                />
              </div>

              {/* isBlocked toggle info */}
              <div className="flex items-center space-x-2 bg-background/50 border border-glass-border p-3.5 rounded-xl text-[10px] text-muted-text leading-relaxed">
                <Info className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <p>Blocking a date immediately disables it from the client step-by-step calendar. Past appointments on this day will require manual rescheduling.</p>
              </div>

              {statusMsg.text && (
                <div className={`flex items-start space-x-2 text-xs p-3.5 rounded-xl border ${
                  statusMsg.type === 'success' 
                    ? 'border-green-500/20 bg-green-500/5 text-green-400' 
                    : 'border-red-500/20 bg-red-500/5 text-red-400'
                }`}>
                  {statusMsg.type === 'success' ? (
                    <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase transition-colors flex items-center justify-center space-x-1"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Block Calendar Date</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Holidays List Panel (Right) */}
        <div className="lg:col-span-8">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3">
              Blocked Calendar Ledger
            </h2>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {holidays.length > 0 ? (
                holidays.map((h) => (
                  <div 
                    key={h.id} 
                    className="flex items-center justify-between p-4 bg-background/50 border border-glass-border rounded-xl hover:border-gold/25 transition-all"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-xs flex items-center">
                        <Calendar className="h-3.5 w-3.5 text-gold mr-1.5" />
                        <span>{h.date}</span>
                      </p>
                      <p className="text-[10px] text-muted-text pl-5">Reason: {h.description || 'Not specified'}</p>
                    </div>

                    <button
                      onClick={() => handleDelete(h.id)}
                      disabled={deletingId === h.id}
                      className="p-2 rounded bg-[#121622] hover:text-red-400 text-slate-400 border border-glass-border transition-colors shrink-0"
                      title="Remove Block"
                    >
                      {deletingId === h.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-xs text-muted-text border border-dashed border-glass-border rounded-xl">
                  No custom holidays blocked. Salon is open Mon - Sat.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

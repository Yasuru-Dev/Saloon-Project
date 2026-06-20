'use client';

import React, { useState, useEffect } from 'react';
import { 
  Check, X, FileText, Search, Loader2, ArrowUpRight, ShieldAlert,
  Calendar, Phone, Mail, User, Info, CheckCircle, Clock
} from 'lucide-react';

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  notes?: string;
  date: string;
  timeSlot: string;
  status: string;
  service?: {
    name: string;
    price: number;
  };
}

export default function BookingsAdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'CANCELLED' | 'COMPLETED'>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/admin/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      if (res.ok) {
        // Refresh local items
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCSV = () => {
    window.open('/api/admin/bookings?export=csv', '_blank');
  };

  // Filtering
  const filteredBookings = bookings
    .filter(b => {
      const matchesSearch = b.customerName.toLowerCase().includes(search.toLowerCase()) || 
                            b.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
                            (b.service?.name || '').toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.timeSlot.localeCompare(a.timeSlot));

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 text-gold animate-spin" />
          <p className="text-xs text-muted-text">Opening appointment ledger...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title & CSV Export */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-wide">Manage Placements</h1>
          <p className="text-xs text-muted-text mt-1">Audit customer bookings, adjust status, and download logs.</p>
        </div>
        
        <button
          onClick={handleExportCSV}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase tracking-widest transition-all duration-200 shadow-md shrink-0"
        >
          <FileText className="h-4 w-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
          <input
            type="text"
            placeholder="Search customer, email, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#121622] border border-glass-border rounded-xl pl-10 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
          />
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:ml-auto">
          {['ALL', 'PENDING', 'APPROVED', 'CANCELLED', 'COMPLETED'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border ${
                statusFilter === filter
                  ? 'bg-gold text-black border-gold'
                  : 'bg-transparent text-slate-400 border-glass-border hover:border-gold/30'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table / List */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0B0D15] border-b border-glass-border text-muted-text uppercase font-semibold tracking-wider">
                <th className="py-4 px-5">Client Info</th>
                <th className="py-4 px-5">Date & Time</th>
                <th className="py-4 px-5">Treatment Details</th>
                <th className="py-4 px-5 text-center">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-border/40">
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-background/40 transition-colors">
                    {/* Customer details */}
                    <td className="py-4 px-5 space-y-1">
                      <p className="font-bold text-foreground">{b.customerName}</p>
                      <div className="flex flex-col space-y-0.5 text-[10px] text-muted-text">
                        <span className="flex items-center"><Mail className="h-3 w-3 mr-1 text-gold/60" /> {b.customerEmail}</span>
                        {b.customerPhone && <span className="flex items-center"><Phone className="h-3 w-3 mr-1 text-gold/60" /> {b.customerPhone}</span>}
                      </div>
                      {b.notes && (
                        <p className="text-[10px] text-yellow-400/90 italic bg-yellow-500/5 border border-yellow-500/10 p-1.5 rounded-md mt-1 leading-normal max-w-xs">
                          Note: {b.notes}
                        </p>
                      )}
                    </td>

                    {/* Date / Time */}
                    <td className="py-4 px-5 space-y-1">
                      <p className="font-bold">{b.date}</p>
                      <p className="text-[10px] text-muted-text flex items-center">
                        <Clock className="h-3 w-3 mr-1 text-gold/60" /> {b.timeSlot}
                      </p>
                    </td>

                    {/* Service & Price */}
                    <td className="py-4 px-5 space-y-1">
                      <p className="font-bold text-gold">{b.service?.name || 'N/A'}</p>
                      <p className="text-[10px] text-muted-text">Amount: <span className="font-bold text-foreground">${b.service?.price || 0}</span></p>
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-5 text-center">
                      <span className={`inline-block text-[9px] font-bold px-2.5 py-1 rounded-full uppercase border ${
                        b.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        b.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                        b.status === 'COMPLETED' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}>
                        {b.status}
                      </span>
                    </td>

                    {/* Action controllers */}
                    <td className="py-4 px-5 text-right">
                      {updatingId === b.id ? (
                        <Loader2 className="h-4.5 w-4.5 animate-spin text-gold ml-auto" />
                      ) : (
                        <div className="flex items-center justify-end space-x-1.5">
                          {b.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(b.id, 'APPROVED')}
                                className="p-1.5 rounded-lg border border-green-500/30 text-green-400 hover:bg-green-500/15"
                                title="Approve Booking"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                                className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/15"
                                title="Cancel Booking"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {b.status === 'APPROVED' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}
                                className="px-2.5 py-1.5 rounded-lg border border-blue-500/30 text-blue-400 hover:bg-blue-500/15 font-bold uppercase tracking-wider text-[8px]"
                                title="Mark as Completed"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                                className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/15"
                                title="Cancel Booking"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {(b.status === 'CANCELLED' || b.status === 'COMPLETED') && (
                            <span className="text-[10px] text-muted-text italic">Finalized</span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-text">
                    No bookings found matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  DollarSign, Calendar, Clock, AlertCircle, TrendingUp, Users, CheckCircle, 
  ArrowRight, Loader2, Sparkles, UserCheck
} from 'lucide-react';

interface Booking {
  id: string;
  customerName: string;
  customerPhone?: string;
  date: string;
  timeSlot: string;
  status: string;
  service?: {
    name: string;
    price: number;
  };
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Poll dashboard statistics
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch('/api/bookings'); // Secured API call
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  // Compute analytics metrics
  const activeBookings = bookings.filter(b => b.status !== 'CANCELLED');
  const approvedBookings = bookings.filter(b => b.status === 'APPROVED' || b.status === 'COMPLETED');
  const pendingBookings = bookings.filter(b => b.status === 'PENDING');
  
  const totalEarnings = approvedBookings.reduce((sum, b) => sum + (b.service?.price || 0), 0);
  
  // Today's bookings
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysBookings = bookings
    .filter(b => b.date === todayStr && b.status !== 'CANCELLED')
    .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 text-gold animate-spin" />
          <p className="text-xs text-muted-text">Aggregating salon performance analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide">Workspace Analytics</h1>
        <p className="text-xs text-muted-text mt-1">Real-time indicators of business growth and reservations.</p>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Earnings Card */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-gold flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-text">Gross Revenue</span>
            <p className="text-2xl font-serif font-black text-gold">${totalEarnings}</p>
            <span className="text-[9px] text-muted-text">From approved treatments</span>
          </div>
          <div className="p-3 bg-gold/15 rounded-xl text-gold">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Total Bookings Card */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-blue-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-text">Bookings Total</span>
            <p className="text-2xl font-serif font-black text-blue-400">{bookings.length}</p>
            <span className="text-[9px] text-muted-text">All recorded requests</span>
          </div>
          <div className="p-3 bg-blue-500/15 rounded-xl text-blue-400">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        {/* Active Appointments Card */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-green-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-text">Scheduled</span>
            <p className="text-2xl font-serif font-black text-green-400">{approvedBookings.length}</p>
            <span className="text-[9px] text-muted-text">Approved slots booked</span>
          </div>
          <div className="p-3 bg-green-500/15 rounded-xl text-green-400">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Pending Requests Card */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-yellow-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-text">Pending Alerts</span>
            <p className="text-2xl font-serif font-black text-yellow-400">{pendingBookings.length}</p>
            <span className="text-[9px] text-muted-text">Awaiting admin action</span>
          </div>
          <div className="p-3 bg-yellow-500/15 rounded-xl text-yellow-400">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main dashboard contents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Today's appointments / queue (Left) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-glass-border pb-3">
              <div className="flex items-center space-x-2">
                <Clock className="h-4.5 w-4.5 text-gold" />
                <h3 className="font-serif text-lg font-bold">Today&apos;s Salon Queue</h3>
              </div>
              <span className="text-[10px] text-gold font-bold px-2 py-0.5 rounded bg-gold/10 border border-gold/25 uppercase">
                {todaysBookings.length} bookings today
              </span>
            </div>

            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {todaysBookings.length > 0 ? (
                todaysBookings.map((b) => (
                  <div 
                    key={b.id} 
                    className="flex items-center justify-between p-3.5 bg-background/50 border border-glass-border rounded-xl hover:border-gold/25 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-foreground">{b.customerName}</p>
                      <p className="text-[10px] text-gold mt-0.5">{b.service?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-foreground">{b.timeSlot}</p>
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shrink-0 ${
                        b.status === 'COMPLETED' ? 'bg-green-500/15 text-green-400 border border-green-500/20' :
                        b.status === 'PENDING' ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20' :
                        'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                      }`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-xs text-muted-text">
                  No appointments scheduled for today.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Panel / Quick Shortcuts (Right) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="font-serif text-lg font-bold border-b border-glass-border pb-3 flex items-center space-x-2">
              <Sparkles className="h-4.5 w-4.5 text-gold" />
              <span>Admin Operations</span>
            </h3>

            <div className="grid grid-cols-1 gap-3">
              <Link
                href="/admin/dashboard/bookings"
                className="flex items-center justify-between p-4 bg-[#111522] border border-glass-border rounded-xl hover:border-gold/30 hover:bg-[#151B2E] transition-all"
              >
                <div className="text-left space-y-0.5">
                  <p className="text-xs font-bold text-foreground">Manage Bookings</p>
                  <p className="text-[10px] text-muted-text">Approve placement lists and download reports.</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gold" />
              </Link>

              <Link
                href="/admin/dashboard/services"
                className="flex items-center justify-between p-4 bg-[#111522] border border-glass-border rounded-xl hover:border-gold/30 hover:bg-[#151B2E] transition-all"
              >
                <div className="text-left space-y-0.5">
                  <p className="text-xs font-bold text-foreground">Dynamic Pricing Catalog</p>
                  <p className="text-[10px] text-muted-text">Update salon items, descriptions, and durations.</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gold" />
              </Link>

              <Link
                href="/admin/dashboard/holidays"
                className="flex items-center justify-between p-4 bg-[#111522] border border-glass-border rounded-xl hover:border-gold/30 hover:bg-[#151B2E] transition-all"
              >
                <div className="text-left space-y-0.5">
                  <p className="text-xs font-bold text-foreground">Holidays & Closures</p>
                  <p className="text-[10px] text-muted-text">Mark blocked dates to restrict scheduling wizard.</p>
                </div>
                <ArrowRight className="h-4 w-4 text-gold" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { 
  Scissors, LayoutDashboard, Calendar, Settings, Image as ImageIcon, 
  Bell, LogOut, ShieldAlert, AlignLeft, X, Check, Loader2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);

  const isAdmin = (session?.user as any)?.role === 'ADMIN';

  // Load notifications
  const loadNotifications = async () => {
    try {
      const res = await fetch('/api/admin/bookings'); // Wait, we retrieve them from API
      // Let's create an endpoint or pull from database helper. We'll fetch notifications if endpoint exists
      // For now, let's create a notification API endpoint or pull them. We created getNotifications in db-helper.
      // We can fetch notifications. We can query notifications or mock. Let's create a custom route if needed,
      // or retrieve them inside dashboard. To keep it simple, we can fetch from an endpoint /api/admin/notifications
      // that we will quickly create.
      const resNot = await fetch('/api/admin/notifications');
      if (resNot.ok) {
        const data = await resNot.json();
        setNotifications(data);
      }
    } catch (e) {
      // Catch silently
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      loadNotifications();
      const interval = setInterval(loadNotifications, 20000); // Check notifications every 20s
      return () => clearInterval(interval);
    }
  }, [status]);

  const markAllRead = async () => {
    setNotifLoading(true);
    try {
      await fetch('/api/admin/notifications', { method: 'PATCH' });
      loadNotifications();
    } catch (e) {
      console.error(e);
    } finally {
      setNotifLoading(false);
    }
  };

  const navItems = [
    { name: 'Analytics', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Bookings', href: '/admin/dashboard/bookings', icon: Calendar },
    { name: 'Catalog & Prices', href: '/admin/dashboard/services', icon: Settings },
    { name: 'Portfolio Gallery', href: '/admin/dashboard/gallery', icon: ImageIcon },
    { name: 'Holidays Schedule', href: '/admin/dashboard/holidays', icon: ShieldAlert },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#07090E] flex items-center justify-center text-gold">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="h-10 w-10 animate-spin" />
          <p className="text-sm text-muted-text">Opening administrative workspace...</p>
        </div>
      </div>
    );
  }

  // Double check authorization (safety net)
  if (status === 'unauthenticated' || (status === 'authenticated' && !isAdmin)) {
    return (
      <div className="min-h-screen bg-[#07090E] flex items-center justify-center p-4">
        <div className="glass-panel border-red-500/25 bg-red-500/5 max-w-md p-8 rounded-3xl text-center space-y-4">
          <ShieldAlert className="h-12 w-12 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-red-400">Unauthorized Console Access</h2>
          <p className="text-xs text-muted-text">
            Your current credentials do not have administrator permissions. Please log out and sign in using an admin account.
          </p>
          <button 
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="px-6 py-2.5 rounded-full bg-red-500 text-white font-bold text-xs uppercase"
          >
            Go to Admin Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0A0D16] border-r border-glass-border">
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-glass-border space-x-2">
          <Scissors className="h-5 w-5 text-gold" />
          <span className="font-serif text-lg font-bold tracking-widest text-gold-text-gradient">
            HAIR PORT
          </span>
        </div>

        {/* Sidebar Nav links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gold text-black font-bold'
                    : 'text-slate-400 hover:text-gold hover:bg-[#121623]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Profile Card / Sign Out */}
        <div className="p-4 border-t border-glass-border space-y-3">
          <div className="flex items-center space-x-3 bg-[#111522] p-3 rounded-xl border border-glass-border">
            <div className="w-8 h-8 rounded-full bg-gold/15 flex items-center justify-center text-gold text-xs font-bold font-serif">
              A
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate">{session?.user?.name || 'Administrator'}</p>
              <p className="text-[10px] text-muted-text truncate">{session?.user?.email || 'admin@hairport.com'}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs font-semibold uppercase tracking-wider transition-colors duration-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <div className="flex-grow flex flex-col min-w-0">
        
        {/* Dashboard Header */}
        <header className="h-20 bg-[#0A0D16] border-b border-glass-border flex items-center justify-between px-6 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-slate-400 hover:text-gold"
            aria-label="Open sidebar"
          >
            <AlignLeft className="h-6 w-6" />
          </button>

          <h2 className="hidden sm:block text-sm font-semibold text-muted-text uppercase tracking-widest">
            Executive Panel
          </h2>

          {/* Profile Actions & Bell Notifications */}
          <div className="flex items-center space-x-4 ml-auto">
            {/* Bell button */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className={`p-2.5 rounded-full bg-[#121623] hover:text-gold border border-glass-border transition-colors ${
                  unreadCount > 0 ? 'text-gold' : 'text-slate-400'
                }`}
                aria-label="View notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[8px] w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay list dropdown */}
              <AnimatePresence>
                {notifOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="absolute right-0 mt-3 w-80 bg-[#0F121C] border border-glass-border rounded-2xl shadow-2xl p-4 z-50 text-left"
                    >
                      <div className="flex items-center justify-between border-b border-glass-border pb-2.5 mb-2.5 text-xs">
                        <span className="font-bold">Recent Alerts</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            disabled={notifLoading}
                            className="text-[10px] text-gold hover:underline flex items-center"
                          >
                            {notifLoading ? 'Updating...' : 'Mark all read'}
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                        {notifications.length > 0 ? (
                          notifications.map((n) => (
                            <div 
                              key={n.id} 
                              className={`p-2.5 rounded-lg border text-[11px] leading-relaxed transition-colors ${
                                n.read 
                                  ? 'border-glass-border/30 bg-background/20 text-slate-400' 
                                  : 'border-gold/20 bg-gold/5 text-slate-100'
                              }`}
                            >
                              <p>{n.message}</p>
                              <span className="text-[9px] text-muted-text mt-1 block">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6 text-[10px] text-muted-text">
                            No alerts logged.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Profile Trigger indicator */}
            <div className="lg:hidden">
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="p-2.5 rounded-full bg-[#121623] hover:text-red-400 border border-glass-border text-slate-400 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Main Viewport */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#07090E]">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-64 bg-[#0A0D16] border-r border-glass-border z-50 flex flex-col lg:hidden"
            >
              <div className="h-20 flex items-center justify-between px-6 border-b border-glass-border">
                <div className="flex items-center space-x-2">
                  <Scissors className="h-5 w-5 text-gold" />
                  <span className="font-serif text-lg font-bold text-gold-text-gradient tracking-widest">HAIR PORT</span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 text-slate-400 hover:text-gold"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gold text-black font-bold'
                          : 'text-slate-400 hover:text-gold hover:bg-[#121623]'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-glass-border space-y-3">
                <div className="flex items-center space-x-3 bg-[#111522] p-3 rounded-xl border border-glass-border">
                  <div className="w-8 h-8 rounded-full bg-gold/15 flex items-center justify-center text-gold text-xs font-bold">
                    A
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate">{session?.user?.name || 'Admin'}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSidebarOpen(false);
                    signOut({ callbackUrl: '/' });
                  }}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs font-semibold uppercase transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

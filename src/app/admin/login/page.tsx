'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Scissors, Lock, Mail, AlertTriangle, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false
      });

      if (result?.error) {
        setError('Invalid email or password. Please try again.');
        setLoading(false);
      } else {
        router.refresh();
        router.push('/admin/dashboard');
      }
    } catch (err) {
      setError('Authentication failed. Check your connection.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07090E] px-4">
      {/* Background glow overlay */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        
        {/* Logo Header */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-gold/10 border border-gold/20 text-gold mb-2">
            <Scissors className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-widest text-gold-text-gradient">HAIR PORT</h1>
          <p className="text-xs text-muted-text uppercase tracking-widest font-semibold">Admin Administration Console</p>
        </div>

        {/* Login Form Panel */}
        <div className="glass-panel border-glass-border bg-[#0B0F19]/80 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold font-serif text-foreground">Sign In</h2>
            <p className="text-xs text-muted-text">Enter secure credentials to open the manager dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/80" />
                <input
                  type="email"
                  required
                  placeholder="admin@hairport.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl pl-12 pr-4 py-3 text-sm focus:border-gold focus:outline-none text-foreground transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Security Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/80" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl pl-12 pr-4 py-3 text-sm focus:border-gold focus:outline-none text-foreground transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start space-x-2 text-xs text-red-400 border border-red-500/20 bg-red-500/5 p-3.5 rounded-xl">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  <span>Authorizing Console Access...</span>
                </>
              ) : (
                <span>Open Dashboard</span>
              )}
            </button>
          </form>

          {/* Test info box */}
          <div className="border border-dashed border-glass-border p-4 rounded-xl bg-background/50">
            <h4 className="text-[10px] font-bold tracking-widest text-gold uppercase mb-1">Local Testing Credentials</h4>
            <p className="text-[10px] text-muted-text leading-relaxed">
              Email: <span className="text-foreground font-mono">admin@hairport.com</span> <br />
              Password: <span className="text-foreground font-mono">admin123</span>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

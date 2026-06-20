'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit2, Loader2, Sparkles, Scissors, Info, 
  Save, X, DollarSign, Clock, Settings
} from 'lucide-react';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  };
}

export default function ServicesAdminPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('60');
  const [categoryId, setCategoryId] = useState('cat-1'); // Default to Hair Cutting

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/admin/services');
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleEdit = (s: Service) => {
    setId(s.id);
    setName(s.name);
    setDescription(s.description || '');
    setPrice(s.price.toString());
    setDuration(s.duration.toString());
    setCategoryId(s.categoryId);
  };

  const handleResetForm = () => {
    setId('');
    setName('');
    setDescription('');
    setPrice('');
    setDuration('60');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !duration || !categoryId) {
      alert('Required parameters are missing.');
      return;
    }

    setSaving(true);
    const method = id ? 'PATCH' : 'POST';

    try {
      const res = await fetch('/api/admin/services', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: id || undefined,
          name,
          description,
          price: parseFloat(price),
          duration: parseInt(duration),
          categoryId
        })
      });

      if (res.ok) {
        handleResetForm();
        fetchServices();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save service.');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating service catalog.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (targetId: string) => {
    if (!confirm('Are you sure you want to delete this service? All associated bookings will be affected.')) {
      return;
    }

    setDeletingId(targetId);
    try {
      const res = await fetch(`/api/admin/services?id=${targetId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setServices(prev => prev.filter(s => s.id !== targetId));
      }
    } catch (e) {
      console.error(e);
      alert('Failed to delete service.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 text-gold animate-spin" />
          <p className="text-xs text-muted-text">Opening catalog editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide">Catalog & Pricing</h1>
        <p className="text-xs text-muted-text mt-1">Manage categories, modify styling services, and set dynamic pricing tiers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Form Panel (Left) */}
        <div className="lg:col-span-4">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full relative overflow-hidden">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3 flex items-center space-x-2">
              <Settings className="h-4.5 w-4.5 text-gold" />
              <span>{id ? 'Modify Service' : 'Add New Service'}</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Service Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                >
                  <option value="cat-1">Hair Cutting</option>
                  <option value="cat-2">Beauty Salon</option>
                </select>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Balayage Highlights"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Description</label>
                <textarea
                  rows={3}
                  placeholder="Service description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Price */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gold/80" />
                    <input
                      type="number"
                      required
                      placeholder="50"
                      min="0"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full bg-[#121622] border border-glass-border rounded-xl pl-8 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Duration (min)</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gold/80" />
                    <input
                      type="number"
                      required
                      placeholder="60"
                      min="1"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-[#121622] border border-glass-border rounded-xl pl-8 pr-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                {id && (
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="flex-grow py-3 rounded-xl border border-glass-border hover:bg-background text-xs font-bold uppercase transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-grow py-3 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase transition-colors flex items-center justify-center space-x-1"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{id ? 'Save Changes' : 'Register Service'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Services List Panel (Right) */}
        <div className="lg:col-span-8">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3">
              Dynamic Pricing Grid
            </h2>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1">
              {['cat-1', 'cat-2'].map((catId) => {
                const catServices = services.filter(s => s.categoryId === catId);
                const catName = catId === 'cat-1' ? 'Hair Cutting' : 'Beauty Salon';
                const CatIcon = catId === 'cat-1' ? Scissors : Sparkles;
                
                return (
                  <div key={catId} className="space-y-3">
                    <div className="flex items-center space-x-2 text-gold font-serif font-bold text-sm border-b border-glass-border pb-1">
                      <CatIcon className="h-4 w-4" />
                      <span>{catName}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {catServices.length > 0 ? (
                        catServices.map((s) => (
                          <div 
                            key={s.id} 
                            className="bg-background/40 border border-glass-border hover:border-gold/25 p-4 rounded-xl flex justify-between gap-4 transition-colors"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="font-bold text-xs truncate">{s.name}</p>
                              <p className="text-[10px] text-muted-text line-clamp-1">{s.description || 'No description provided.'}</p>
                              <p className="text-[9px] text-gold/75 font-semibold pt-1">Duration: {s.duration}m | Price: ${s.price}</p>
                            </div>

                            <div className="flex flex-col justify-between items-end shrink-0">
                              <div className="flex space-x-1.5">
                                <button
                                  onClick={() => handleEdit(s)}
                                  className="p-1 rounded bg-[#121622] hover:text-gold text-slate-400 border border-glass-border"
                                  title="Edit"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDelete(s.id)}
                                  disabled={deletingId === s.id}
                                  className="p-1 rounded bg-[#121622] hover:text-red-400 text-slate-400 border border-glass-border"
                                  title="Delete"
                                >
                                  {deletingId === s.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-2 py-4 text-center text-[10px] text-muted-text italic">
                          No services registered.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

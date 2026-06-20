'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, Sparkles, Calendar as CalendarIcon, Clock, User, Phone, CheckCircle, AlertTriangle, ArrowRight, ArrowLeft, Loader2, Info } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  description: string;
  categoryId: string;
}

interface Holiday {
  id: string;
  date: string;
  description: string;
  isBlocked: boolean;
}

function BookingWizard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preselectedServiceId = searchParams.get('serviceId');

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);

  // Selections
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Form
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successBooking, setSuccessBooking] = useState<any>(null);

  // Load Categories & Services
  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch categories
        const resCat = await fetch('/api/admin/services');
        if (resCat.ok) {
          const allServices = await resCat.json();
          // Filter unique categories
          const catsMap: { [key: string]: Category } = {};
          const servicesList: Service[] = [];
          
          allServices.forEach((s: any) => {
            if (s.category) {
              catsMap[s.category.id] = s.category;
            }
            servicesList.push({
              id: s.id,
              name: s.name,
              price: s.price,
              duration: s.duration,
              description: s.description || '',
              categoryId: s.categoryId
            });
          });

          const cats = Object.values(catsMap);
          setCategories(cats);
          setServices(servicesList);

          // If preselected service is present, match it
          if (preselectedServiceId) {
            const serv = servicesList.find(s => s.id === preselectedServiceId);
            if (serv) {
              setSelectedService(serv);
              setSelectedCategory(serv.categoryId);
              setStep(3); // Skip directly to date select
            }
          }
        }

        // Fetch Holidays
        const resHol = await fetch('/api/admin/holidays');
        if (resHol.ok) {
          const holData = await resHol.json();
          setHolidays(holData);
        }
      } catch (err) {
        console.error('Failed to load booking configurations', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [preselectedServiceId]);

  // Load available slots when date is selected
  useEffect(() => {
    if (!selectedDate || !selectedService) return;

    const loadSlots = async () => {
      setSlotsLoading(true);
      setSelectedSlot('');
      try {
        const res = await fetch(`/api/bookings/slots?date=${selectedDate}`);
        if (res.ok) {
          const data = await res.json();
          setAvailableSlots(data.slots || []);
        }
      } catch (err) {
        console.error('Error fetching slots', err);
      } finally {
        setSlotsLoading(false);
      }
    };
    loadSlots();
  }, [selectedDate, selectedService]);

  const handleNextStep = () => {
    if (step === 1 && !selectedCategory) return;
    if (step === 2 && !selectedService) return;
    if (step === 3 && !selectedDate) return;
    if (step === 4 && !selectedSlot) return;
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    if (step === 3 && preselectedServiceId) {
      router.push('/booking'); // Reset preselect
      setStep(1);
      return;
    }
    setStep(prev => prev - 1);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.customerEmail) {
      setErrorMsg('Name and Email are required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          notes: form.notes,
          date: selectedDate,
          timeSlot: selectedSlot,
          serviceId: selectedService?.id
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register appointment.');
      }

      setSuccessBooking(data.booking);
      setStep(6); // Go to success page
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong. Please check connection.');
    } finally {
      setSubmitting(false);
    }
  };

  // Date blocking validation helper
  const getMinMaxDate = () => {
    const today = new Date();
    const min = today.toISOString().split('T')[0];
    // Max 30 days in advance
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30);
    const max = maxDate.toISOString().split('T')[0];
    return { min, max };
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateStr = e.target.value;
    // Check if Sunday
    const day = new Date(dateStr).getDay();
    if (day === 0) {
      alert('We are closed on Sundays. Please select a different day.');
      setSelectedDate('');
      return;
    }

    // Check if holiday
    const isHoliday = holidays.some(h => h.date === dateStr && h.isBlocked);
    if (isHoliday) {
      const holidayDesc = holidays.find(h => h.date === dateStr)?.description || 'Holiday';
      alert(`Selected date is blocked: ${holidayDesc}. Please select another date.`);
      setSelectedDate('');
      return;
    }

    setSelectedDate(dateStr);
  };

  const { min, max } = getMinMaxDate();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pt-20">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="h-10 w-10 text-gold animate-spin" />
          <p className="text-sm text-muted-text">Preparing luxury appointment scheduler...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Progress Tracker */}
        {step <= 5 && (
          <div className="mb-12">
            <div className="flex justify-between items-center text-xs uppercase tracking-widest text-muted-text font-semibold">
              <span>Step {step} of 5</span>
              <span>
                {step === 1 && 'Select Treatment Category'}
                {step === 2 && 'Select Styling Service'}
                {step === 3 && 'Choose Booking Date'}
                {step === 4 && 'Pick Time Slot'}
                {step === 5 && 'Customer Placement Details'}
              </span>
            </div>
            <div className="w-full bg-glass-border h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-gold h-full transition-all duration-350"
                style={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Wizard Panel */}
        <div className="glass-panel rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gold/5 rounded-full blur-3xl pointer-events-none" />

          {/* STEP 1: Select Category */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-serif font-bold">Select Category</h2>
                <p className="text-xs text-muted-text">Choose the primary category of styling or beauty care you require.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const Icon = cat.slug === 'hair-cutting' ? Scissors : Sparkles;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setSelectedService(null); // Reset service
                        handleNextStep();
                      }}
                      className={`flex flex-col items-center justify-center p-8 rounded-2xl border text-center transition-all duration-300 gap-4 ${
                        selectedCategory === cat.id
                          ? 'border-gold bg-gold/10 shadow-lg text-gold'
                          : 'border-glass-border bg-card-bg hover:border-gold/30 text-foreground/80'
                      }`}
                    >
                      <Icon className="h-10 w-10 shrink-0" />
                      <span className="font-serif text-lg font-bold tracking-wide">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Select Service */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-serif font-bold">Select Service</h2>
                  <p className="text-xs text-muted-text font-serif">Select the specific service from our catalog.</p>
                </div>
                <button 
                  onClick={handlePrevStep}
                  className="text-xs text-gold flex items-center hover:underline"
                >
                  <ArrowLeft className="h-3 w-3 mr-1" /> Back
                </button>
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {services
                  .filter(s => s.categoryId === selectedCategory)
                  .map((service) => (
                    <button
                      key={service.id}
                      onClick={() => {
                        setSelectedService(service);
                        setSelectedDate(''); // Reset date & slot
                        setSelectedSlot('');
                        setStep(3); // Go directly to calendar
                      }}
                      className={`w-full flex items-center justify-between p-5 rounded-xl border text-left transition-all duration-300 gap-4 ${
                        selectedService?.id === service.id
                          ? 'border-gold bg-gold/5 text-gold'
                          : 'border-glass-border bg-card-bg hover:border-gold/25'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm text-foreground">{service.name}</p>
                        <p className="text-xs text-muted-text truncate max-w-sm">{service.description}</p>
                        <div className="flex items-center space-x-2 text-[10px] text-muted-text pt-1">
                          <Clock className="h-3.5 w-3.5 text-gold/60" />
                          <span>{service.duration} mins</span>
                        </div>
                      </div>
                      <span className="font-serif font-black text-gold text-lg shrink-0">${service.price}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* STEP 3: Select Date */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-serif font-bold">Choose Date</h2>
                  <p className="text-xs text-muted-text">Select a date within the next 30 days. We close on Sundays.</p>
                </div>
                <button 
                  onClick={handlePrevStep}
                  className="text-xs text-gold flex items-center hover:underline"
                >
                  <ArrowLeft className="h-3 w-3 mr-1" /> Back
                </button>
              </div>

              <div className="flex flex-col space-y-4">
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gold" />
                  <input
                    type="date"
                    min={min}
                    max={max}
                    value={selectedDate}
                    onChange={handleDateChange}
                    className="w-full bg-card-bg border border-glass-border text-foreground text-sm rounded-xl pl-12 pr-4 py-3.5 focus:border-gold focus:outline-none transition-colors cursor-pointer"
                  />
                </div>

                {/* Legend alert */}
                <div className="flex items-start space-x-2 text-xs text-muted-text border border-glass-border p-4 rounded-xl bg-background/50">
                  <Info className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <p>Holidays and locked dates are restricted automatically. Slots update instantly. Selected styling: <span className="text-gold font-semibold">{selectedService?.name}</span>.</p>
                </div>

                {selectedDate && (
                  <button
                    onClick={handleNextStep}
                    className="w-full py-3.5 rounded-xl bg-gold text-black hover:bg-gold-hover text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2 shadow-md"
                  >
                    <span>Proceed to Time Slots</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Select Time Slot */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-serif font-bold">Pick Time Slot</h2>
                  <p className="text-xs text-muted-text">Available hours for {selectedDate}. Choose a preferred hour.</p>
                </div>
                <button 
                  onClick={handlePrevStep}
                  className="text-xs text-gold flex items-center hover:underline"
                >
                  <ArrowLeft className="h-3 w-3 mr-1" /> Back
                </button>
              </div>

              {slotsLoading ? (
                <div className="text-center py-10 flex flex-col items-center space-y-3">
                  <Loader2 className="h-8 w-8 text-gold animate-spin" />
                  <p className="text-xs text-muted-text">Calculating active slots...</p>
                </div>
              ) : availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setStep(5); // Proceed to form
                      }}
                      className={`py-3 rounded-xl border text-center text-xs font-semibold tracking-wider transition-all duration-200 ${
                        selectedSlot === slot
                          ? 'border-gold bg-gold text-black font-extrabold shadow-md'
                          : 'border-glass-border bg-card-bg hover:border-gold/40 text-foreground/80'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-muted-text border border-dashed border-glass-border rounded-xl">
                  No slots available for this day. Please pick a different date.
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Customer Form */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="space-y-2 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-serif font-bold">Client Information</h2>
                  <p className="text-xs text-muted-text">Fill in your placement info to complete the reservation.</p>
                </div>
                <button 
                  onClick={handlePrevStep}
                  className="text-xs text-gold flex items-center hover:underline"
                >
                  <ArrowLeft className="h-3 w-3 mr-1" /> Back
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold" />
                    <input
                      type="text"
                      name="customerName"
                      required
                      placeholder="e.g. Victoria Sterling"
                      value={form.customerName}
                      onChange={handleFormChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl pl-12 pr-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold" />
                    <input
                      type="email"
                      name="customerEmail"
                      required
                      placeholder="e.g. victoria@example.com"
                      value={form.customerEmail}
                      onChange={handleFormChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl pl-12 pr-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Phone Number (Optional)</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold" />
                    <input
                      type="tel"
                      name="customerPhone"
                      placeholder="e.g. +94 77 123 4567"
                      value={form.customerPhone}
                      onChange={handleFormChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl pl-12 pr-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors"
                    />
                  </div>
                  {/* Mandatory Notice message */}
                  <p className="text-[10px] text-muted-text leading-relaxed pt-1.5 flex items-start space-x-1">
                    <Info className="h-3.5 w-3.5 text-gold/80 shrink-0 mt-0.5" />
                    <span>Phone number is optional and will only be used for appointment-related notifications or closure announcements via WhatsApp or SMS.</span>
                  </p>
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Special Requests / Notes (Optional)</label>
                  <textarea
                    name="notes"
                    rows={3}
                    placeholder="Provide any instructions or details here..."
                    value={form.notes}
                    onChange={handleFormChange}
                    className="w-full bg-card-bg border border-glass-border rounded-xl px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors resize-none"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-center space-x-2 text-xs text-red-400 border border-red-500/20 bg-red-500/5 p-3.5 rounded-xl">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Confirming Placement...</span>
                    </>
                  ) : (
                    <span>Reserve Placement (${selectedService?.price})</span>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* STEP 6: Success Placement */}
          {step === 6 && successBooking && (
            <div className="text-center space-y-6 py-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold animate-bounce">
                  <CheckCircle className="h-10 w-10" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-serif font-extrabold tracking-wide text-gold">Placement Secured!</h2>
                <p className="text-sm text-muted-text">Your appointment has been registered successfully.</p>
              </div>

              <div className="glass-panel border-glass-border rounded-2xl p-6 text-left max-w-md mx-auto space-y-3 bg-background/50">
                <div className="flex justify-between border-b border-glass-border/50 pb-2 text-xs">
                  <span className="text-muted-text">Booking Reference:</span>
                  <span className="font-mono text-foreground font-bold">{successBooking.id.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between border-b border-glass-border/50 pb-2 text-xs">
                  <span className="text-muted-text">Customer:</span>
                  <span className="font-bold text-foreground">{successBooking.customerName}</span>
                </div>
                <div className="flex justify-between border-b border-glass-border/50 pb-2 text-xs">
                  <span className="text-muted-text">Treatment:</span>
                  <span className="text-gold font-bold">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between border-b border-glass-border/50 pb-2 text-xs">
                  <span className="text-muted-text">Schedule:</span>
                  <span className="font-bold text-foreground">{successBooking.date} at {successBooking.timeSlot}</span>
                </div>
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-muted-text">Notice:</span>
                  <span className="text-[10px] text-muted-text italic text-right max-w-[200px]">A confirmation has been logged for scheduling.</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <button
                  onClick={() => router.push('/')}
                  className="px-6 py-3 rounded-full border border-glass-border text-foreground hover:bg-gold/10 text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Return Home
                </button>
                <button
                  onClick={() => {
                    // Reset scheduling wizard
                    setStep(1);
                    setSelectedCategory('');
                    setSelectedService(null);
                    setSelectedDate('');
                    setSelectedSlot('');
                  }}
                  className="px-6 py-3 rounded-full bg-gold text-black hover:bg-gold-hover text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Book Another Treatment
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center pt-20">
        <Loader2 className="h-10 w-10 text-gold animate-spin" />
      </div>
    }>
      <BookingWizard />
    </Suspense>
  );
}

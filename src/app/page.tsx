'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, Star, Users, Clock, Calendar, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Sparkles, AlertCircle } from 'lucide-react';

interface QueueData {
  currentService: { customerName: string; serviceName: string; timeSlot: string } | null;
  nextService: { customerName: string; serviceName: string; timeSlot: string } | null;
  waitingCount: number;
}

export default function HomePage() {
  const [queue, setQueue] = useState<QueueData>({
    currentService: null,
    nextService: null,
    waitingCount: 0
  });
  const [queueLoading, setQueueLoading] = useState(true);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPwaBanner, setShowPwaBanner] = useState(false);

  // Poll Queue Status
  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const res = await fetch('/api/bookings/queue');
        if (res.ok) {
          const data = await res.json();
          setQueue(data);
        }
      } catch (err) {
        console.error('Failed to fetch queue', err);
      } finally {
        setQueueLoading(false);
      }
    };
    fetchQueue();
    const interval = setInterval(fetchQueue, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  // Listen for PWA Install Prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPwaBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handlePwaInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPwaBanner(false);
      }
      setDeferredPrompt(null);
    }
  };

  const testimonials = [
    {
      name: "Victoria Sterling",
      role: "Loyal Customer",
      text: "The service at HAIR PORT is absolutely unparalleled. From the obsidian glass interiors to the master stylists, every visit feels like a high-end ritual. My balayage looks pristine.",
      stars: 5,
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop"
    },
    {
      name: "Alexander Mercer",
      role: "Executive client",
      text: "Getting a beard styling here is a masterclass in precision. The hot towel, organic oils, and custom hair designs are top tier. Best salon experience in town, hands down.",
      stars: 5,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
    },
    {
      name: "Isabella Rossi",
      role: "Fashion Consultant",
      text: "HAIR PORT is Colombo's best kept secret. Their skin treatments and makeup services are outstanding. They customize everything. High-performance styling and luxury treatment.",
      stars: 5,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"
    }
  ];

  const featuredServices = [
    { id: 's-1', name: "Men's Premium Cut", category: "Hair Cutting", price: "$30", img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=400&auto=format&fit=crop" },
    { id: 's-2', name: "Women's Deluxe Wash & Cut", category: "Hair Cutting", price: "$50", img: "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=400&auto=format&fit=crop" },
    { id: 's-5', name: "Custom Balayage & Coloring", category: "Hair Cutting", price: "$80", img: "https://images.unsplash.com/photo-1605497746444-ac9dbd505118?q=80&w=400&auto=format&fit=crop" },
    { id: 's-9', name: "Signature Bridal Package", category: "Beauty Salon", price: "$250", img: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=400&auto=format&fit=crop" }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* PWA Install Banner */}
      <AnimatePresence>
        {showPwaBanner && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-20 left-4 right-4 z-40 glass-panel bg-gold/10 border-gold/30 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-3xl mx-auto shadow-2xl"
          >
            <div className="flex items-center space-x-3 text-left">
              <Sparkles className="h-5 w-5 text-gold shrink-0 animate-pulse" />
              <div className="text-sm">
                <p className="font-semibold text-gold">Install HAIR PORT App</p>
                <p className="text-xs text-muted-text">Access dynamic booking, real-time queues, and pricing catalog directly from your homescreen.</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 shrink-0">
              <button 
                onClick={() => setShowPwaBanner(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-foreground hover:bg-gold/10 transition-colors"
              >
                Dismiss
              </button>
              <button 
                onClick={handlePwaInstall}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gold text-black hover:bg-gold-hover transition-colors"
              >
                Install App
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Overlays */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1920&auto=format&fit=crop"
            alt="Luxury Salon Interior"
            fill
            priority
            className="object-cover object-center opacity-40 scale-105 transform transition-transform duration-10000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full text-left pt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-gold/30 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest">
              <Scissors className="h-3.5 w-3.5" />
              <span>Premium Luxury Sanctuary</span>
            </div>
            <h1 className="font-serif text-5xl sm:text-7xl font-extrabold tracking-wide leading-tight">
              ELEVATE YOUR <br />
              <span className="gold-text-gradient">STYLING PORTRAIT</span>
            </h1>
            <p className="text-lg text-muted-text max-w-xl leading-relaxed">
              Step into Colombo&apos;s ultimate luxury grooming and beauty lounge. Where master artistry meets pristine aesthetics for an elevated styling experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-gold hover:bg-gold-hover text-black font-bold uppercase tracking-widest text-xs transition-all duration-300 shadow-lg gold-glow"
              >
                <span>Book Placement</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center px-8 py-4 rounded-full border border-glass-border hover:bg-gold/10 font-bold uppercase tracking-widest text-xs transition-colors duration-300"
              >
                View Services & Pricing
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Queue Status Panel */}
      <section className="relative z-25 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 w-full mb-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col lg:flex-row items-stretch gap-8">
            {/* Left Header */}
            <div className="lg:w-1/3 flex flex-col justify-between space-y-4 border-b lg:border-b-0 lg:border-r border-glass-border pb-6 lg:pb-0 lg:pr-8">
              <div>
                <div className="flex items-center space-x-2 text-gold font-serif text-sm tracking-widest uppercase mb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                  <span>Live Queue Status</span>
                </div>
                <h2 className="text-2xl font-serif font-bold">Avoid the Wait</h2>
                <p className="text-xs text-muted-text mt-2 leading-relaxed">
                  We value your precious time. Check our live salon queue real-time or secure your immediate appointment slot online.
                </p>
              </div>
              <Link 
                href="/booking" 
                className="inline-flex items-center text-xs font-semibold text-gold hover:text-gold-hover group transition-colors pt-2"
              >
                <span>Join Queue Now</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Right Status Cards */}
            <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              {queueLoading ? (
                <div className="col-span-3 text-center py-8 text-muted-text text-sm">
                  Loading live salon queue details...
                </div>
              ) : (
                <>
                  {/* Current Service */}
                  <div className="bg-background/40 border border-glass-border p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-text uppercase tracking-wider">
                      <span>In Styling Chair</span>
                      <Clock className="h-4 w-4 text-gold" />
                    </div>
                    {queue.currentService ? (
                      <div>
                        <p className="font-bold text-foreground truncate">{queue.currentService.customerName}</p>
                        <p className="text-xs text-gold truncate">{queue.currentService.serviceName}</p>
                        <p className="text-xs text-muted-text mt-1">Slot: {queue.currentService.timeSlot}</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-bold text-foreground">Open Chairs</p>
                        <p className="text-xs text-muted-text mt-1">Stylists available</p>
                      </div>
                    )}
                  </div>

                  {/* Next Up */}
                  <div className="bg-background/40 border border-glass-border p-5 rounded-2xl flex flex-col space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-text uppercase tracking-wider">
                      <span>Up Next</span>
                      <Users className="h-4 w-4 text-gold" />
                    </div>
                    {queue.nextService ? (
                      <div>
                        <p className="font-bold text-foreground truncate">{queue.nextService.customerName}</p>
                        <p className="text-xs text-gold truncate">{queue.nextService.serviceName}</p>
                        <p className="text-xs text-muted-text mt-1">Scheduled: {queue.nextService.timeSlot}</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-bold text-foreground">No Wait List</p>
                        <p className="text-xs text-muted-text mt-1">Walk-ins welcome</p>
                      </div>
                    )}
                  </div>

                  {/* Waiting Count */}
                  <div className="bg-background/40 border border-glass-border p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 h-full">
                    <span className="text-xs text-muted-text uppercase tracking-wider">Total Waiting</span>
                    <span className="font-serif text-4xl font-extrabold text-gold animate-bounce">{queue.waitingCount}</span>
                    <span className="text-[10px] text-muted-text">Clients in salon lobby</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Featured Services */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
            <span className="font-serif text-sm tracking-widest text-gold uppercase">Services of Distinction</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-wide">Featured Specialties</h2>
            <p className="text-sm text-muted-text">
              Indulge in our most requested premium services curated to unleash your personal aesthetic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-card-bg border border-glass-border rounded-2xl overflow-hidden hover:border-gold/40 transition-all duration-300"
              >
                <div className="relative h-64 w-full overflow-hidden">
                  <img
                    src={service.img}
                    alt={service.name}
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-4 left-4 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded bg-black/60 border border-glass-border text-gold">
                    {service.category}
                  </span>
                </div>
                <div className="p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold group-hover:text-gold transition-colors truncate">
                      {service.name}
                    </h3>
                    <p className="text-sm text-gold font-semibold mt-2">{service.price}</p>
                  </div>
                  <Link
                    href={{ pathname: '/booking', query: { serviceId: service.id } }}
                    className="mt-4 inline-flex items-center justify-center w-full py-2.5 rounded-xl border border-glass-border hover:bg-gold hover:text-black hover:border-gold text-xs font-semibold tracking-wider uppercase transition-all duration-300"
                  >
                    <span>Secure Slot</span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Luxury Promo Section */}
      <section className="py-24 bg-card-bg relative">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-1.5 text-gold text-xs font-bold uppercase tracking-widest">
            <Sparkles className="h-4 w-4 animate-spin" />
            <span>Seasonal Luxury Experience</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-serif font-extrabold tracking-wide">
            BRIDAL GLOW & BEAUTY PACKAGES
          </h2>
          <p className="text-base text-muted-text max-w-2xl mx-auto leading-relaxed">
            Reserve our ultimate signature package featuring bespoke skin care treatments, customized facials, premium makeup services, and executive styling consultation. 15% off for first-time bookings this month.
          </p>
          <div className="pt-4">
            <Link
              href="/booking"
              className="inline-flex items-center px-8 py-3.5 rounded-full bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-md"
            >
              <span>Secure Promotional Booking</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Customer Testimonial Slider */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
            <span className="font-serif text-sm tracking-widest text-gold uppercase">Kind Words</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-wide">Customer Reviews</h2>
          </div>

          <div className="relative glass-panel rounded-3xl p-8 sm:p-12 shadow-xl overflow-hidden min-h-[300px] flex flex-col justify-between">
            {/* Quote background */}
            <span className="absolute -top-10 -left-6 font-serif text-[150px] font-black text-gold/5 leading-none pointer-events-none select-none">
              &ldquo;
            </span>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center space-x-1">
                  {[...Array(testimonials[activeTestimonial].stars)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-lg italic text-foreground/90 font-serif leading-relaxed">
                  &ldquo;{testimonials[activeTestimonial].text}&rdquo;
                </p>
                <div className="flex items-center space-x-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gold/40">
                    <img
                      src={testimonials[activeTestimonial].image}
                      alt={testimonials[activeTestimonial].name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm tracking-wide">{testimonials[activeTestimonial].name}</h4>
                    <p className="text-xs text-muted-text">{testimonials[activeTestimonial].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-end items-center space-x-3 mt-8 pt-6 border-t border-glass-border">
              <button
                onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                className="p-2.5 rounded-full border border-glass-border hover:border-gold/55 text-foreground hover:text-gold transition-colors"
                aria-label="Previous review"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                className="p-2.5 rounded-full border border-glass-border hover:border-gold/55 text-foreground hover:text-gold transition-colors"
                aria-label="Next review"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

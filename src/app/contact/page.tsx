'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, MessageCircle, CheckCircle, Scissors, AlertTriangle } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Mock submit
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setForm({ name: '', email: '', message: '' });
    }, 1200);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-20 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold/30 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest">
            <MapPin className="h-3.5 w-3.5" />
            <span>Salon Location</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-wide">Contact & Location</h1>
          <p className="text-sm text-muted-text">
            Drop by for a premium consultation or send us a message. We are situated in the heart of Colombo.
          </p>
        </div>

        {/* Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
          
          {/* Column 1: Details */}
          <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
            <div className="glass-panel rounded-3xl p-8 space-y-8 h-full">
              <h2 className="font-serif text-2xl font-bold border-b border-glass-border pb-4">
                Salon Details
              </h2>
              
              <div className="space-y-6">
                {/* Address */}
                <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-full bg-gold/10 text-gold shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-text">Address</h3>
                    <p className="text-sm text-foreground mt-1 leading-relaxed">
                      100 Luxury Avenue, Suite 10, Colombo 03, Sri Lanka
                    </p>
                  </div>
                </div>

                {/* Telephone */}
                <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-full bg-gold/10 text-gold shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-text">Call Us</h3>
                    <p className="text-sm text-foreground mt-1 leading-relaxed">
                      +94 77 123 4567
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-full bg-gold/10 text-gold shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-text">Email Address</h3>
                    <p className="text-sm text-foreground mt-1 leading-relaxed">
                      info@hairport.com
                    </p>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="flex items-start space-x-4">
                  <div className="p-3 rounded-full bg-gold/10 text-gold shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-muted-text">Business Hours</h3>
                    <ul className="text-xs text-muted-text mt-1.5 space-y-1">
                      <li className="flex justify-between w-48"><span>Mon - Fri:</span> <span className="text-foreground">9:00 AM - 8:00 PM</span></li>
                      <li className="flex justify-between w-48"><span>Saturday:</span> <span className="text-foreground">9:00 AM - 7:00 PM</span></li>
                      <li className="flex justify-between w-48"><span>Sunday:</span> <span className="text-foreground">10:00 AM - 6:00 PM</span></li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* WhatsApp direct link */}
              <div className="pt-4 border-t border-glass-border">
                <a
                  href="https://wa.me/94771234567?text=Hello%20HAIR%20PORT,%20I%20would%20like%20to%20inquire%20about%20salon%20placements."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 py-3.5 w-full rounded-xl border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 text-green-400 font-bold uppercase tracking-widest text-xs transition-colors duration-250"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>Connect on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Email Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-3xl p-8 sm:p-10 h-full relative overflow-hidden">
              <h2 className="font-serif text-2xl font-bold border-b border-glass-border pb-4 mb-6">
                Send a Message
              </h2>

              {success ? (
                <div className="text-center py-12 space-y-4">
                  <div className="flex justify-center">
                    <div className="w-12 h-12 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-gold animate-bounce">
                      <CheckCircle className="h-6 w-6" />
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-gold">Message Sent!</h3>
                  <p className="text-xs text-muted-text max-w-sm mx-auto">
                    Thank you for reaching out. A salon coordinator will respond to your inquiry via email within 24 hours.
                  </p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="px-5 py-2.5 rounded-full border border-glass-border hover:bg-gold/10 text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Victoria Sterling"
                      value={form.name}
                      onChange={handleChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="e.g. victoria@example.com"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-text uppercase tracking-wider">Your Message</label>
                    <textarea
                      name="message"
                      rows={5}
                      required
                      placeholder="Write your questions or special package booking requests here..."
                      value={form.message}
                      onChange={handleChange}
                      className="w-full bg-card-bg border border-glass-border rounded-xl px-4 py-3 text-sm focus:border-gold focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
                  >
                    {submitting ? (
                      <span>Sending Message...</span>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

        {/* Map Integration */}
        <div className="glass-panel border-glass-border rounded-3xl p-2 shadow-2xl overflow-hidden h-[450px]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.825838029517!2d79.84920257591461!3d6.911409218671408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae259411d382759%3A0x8e833e7d58adbe9!2sColombo%2003%2C%20Colombo!5e0!3m2!1sen!2slk!4v1717800000000!5m2!1sen!2slk"
            className="w-full h-full border-0 rounded-2xl grayscale"
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="HAIR PORT Salon Map Location"
          />
        </div>

      </div>
    </div>
  );
}

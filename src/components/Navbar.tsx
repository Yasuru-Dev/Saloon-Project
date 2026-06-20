'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Scissors, User, LayoutDashboard, LogOut } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();

  const isAdmin = (session?.user as any)?.role === 'ADMIN';

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Services & Pricing', href: '/pricing' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-panel py-3 shadow-lg'
          : 'bg-transparent py-5 border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <Scissors className="h-6 w-6 text-gold group-hover:rotate-45 transition-transform duration-300" />
          <span className="font-serif text-2xl font-bold tracking-widest text-gold-text-gradient">
            HAIR PORT
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium tracking-wide transition-colors hover:text-gold ${
                  isActive ? 'text-gold border-b border-gold/40 pb-1' : 'text-foreground/80'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* CTA & User Status (Desktop) */}
        <div className="hidden md:flex items-center space-x-4">
          <Link
            href="/booking"
            className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-widest bg-gold hover:bg-gold-hover text-black transition-all duration-200 shadow-md gold-glow-hover"
          >
            Book Appointment
          </Link>

          {session ? (
            <div className="flex items-center space-x-2 border-l border-glass-border pl-4">
              {isAdmin && (
                <Link
                  href="/admin/dashboard"
                  className="p-2 rounded-full hover:bg-gold-light/10 text-gold hover:text-gold-hover transition-colors"
                  title="Admin Dashboard"
                >
                  <LayoutDashboard className="h-5 w-5" />
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="p-2 rounded-full hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link
              href="/admin/login"
              className="p-2 rounded-full hover:bg-gold-light/10 text-foreground/75 hover:text-gold transition-colors"
              title="Admin Portal"
            >
              <User className="h-5 w-5" />
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-lg text-foreground hover:text-gold transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel border-t border-glass-border bg-background"
          >
            <div className="px-4 pt-3 pb-6 space-y-4">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block text-base font-medium tracking-wide py-2 ${
                      isActive ? 'text-gold' : 'text-foreground/80'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <div className="border-t border-glass-border pt-4 flex flex-col space-y-4">
                <Link
                  href="/booking"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 rounded-full text-xs font-semibold uppercase tracking-widest bg-gold text-black hover:bg-gold-hover transition-colors"
                >
                  Book Appointment
                </Link>

                {session ? (
                  <div className="flex items-center justify-between py-2 px-1">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gold-light/20 flex items-center justify-center text-gold">
                        <User className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium truncate max-w-[150px]">
                        {session.user?.name || 'Admin'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isAdmin && (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setIsOpen(false)}
                          className="p-2 rounded-full hover:bg-gold-light/10 text-gold transition-colors"
                        >
                          <LayoutDashboard className="h-5 w-5" />
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          signOut({ callbackUrl: '/' });
                        }}
                        className="p-2 rounded-full hover:bg-red-500/10 text-red-400 transition-colors"
                      >
                        <LogOut className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/admin/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-2.5 rounded-full text-xs font-medium border border-glass-border text-foreground hover:bg-gold/10 transition-colors"
                  >
                    Admin Portal Login
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

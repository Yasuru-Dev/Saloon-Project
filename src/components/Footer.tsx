import Link from 'next/link';
import { Scissors, Phone, Mail, MapPin, MessageCircle } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#04060A] border-t border-glass-border pt-16 pb-8 text-foreground/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* About Column */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Scissors className="h-6 w-6 text-gold" />
            <span className="font-serif text-xl font-bold tracking-widest text-gold-text-gradient">
              HAIR PORT
            </span>
          </div>
          <p className="text-sm text-muted-text leading-relaxed">
            HAIR PORT is a luxury styling sanctuary offering premium hair cutting, custom coloring, and advanced organic skin treatments for an elevated self-care experience.
          </p>
        </div>

        {/* Business Hours Column */}
        <div>
          <h3 className="font-serif text-lg text-gold font-semibold tracking-wide mb-4">
            Hours of Elegance
          </h3>
          <ul className="space-y-2 text-sm text-muted-text">
            <li className="flex justify-between">
              <span>Monday - Friday</span>
              <span className="text-foreground">9:00 AM - 8:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Saturday</span>
              <span className="text-foreground">9:00 AM - 7:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Sunday</span>
              <span className="text-foreground">10:00 AM - 6:00 PM</span>
            </li>
          </ul>
        </div>

        {/* Links Column */}
        <div>
          <h3 className="font-serif text-lg text-gold font-semibold tracking-wide mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-gold transition-colors text-muted-text">
                Home
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-gold transition-colors text-muted-text">
                Services & Pricing
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-gold transition-colors text-muted-text">
                Gallery
              </Link>
            </li>
            <li>
              <Link href="/booking" className="hover:text-gold transition-colors text-muted-text">
                Book Appointment
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Column */}
        <div className="space-y-4">
          <h3 className="font-serif text-lg text-gold font-semibold tracking-wide mb-4">
            Get in Touch
          </h3>
          <ul className="space-y-3 text-sm text-muted-text">
            <li className="flex items-start space-x-2">
              <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
              <span>100 Luxury Avenue, Suite 10, Colombo, Sri Lanka</span>
            </li>
            <li className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-gold shrink-0" />
              <span>+94 77 123 4567</span>
            </li>
            <li className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-gold shrink-0" />
              <span>info@hairport.com</span>
            </li>
          </ul>

          <a
            href="https://wa.me/94771234567"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 text-green-400 hover:text-green-300 text-xs font-semibold uppercase tracking-wider transition-colors duration-200"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat via WhatsApp</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-glass-border pt-8 text-center text-xs text-muted-text flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>&copy; {currentYear} HAIR PORT. All rights reserved.</p>
        <p className="hover:text-gold transition-colors cursor-pointer">
          Privacy Policy & Terms of Service
        </p>
      </div>
    </footer>
  );
}

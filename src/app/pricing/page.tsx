import React from 'react';
import Link from 'next/link';
import { Scissors, Sparkles, Clock, ArrowRight, DollarSign } from 'lucide-react';
import { getCategoriesWithServices } from '@/lib/db-helper';

// Force dynamic fetch to ensure prices edit instantly in dashboard
export const revalidate = 0;

export default async function PricingPage() {
  const categories = await getCategoriesWithServices();

  return (
    <div className="pt-28 pb-24 min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-20 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold/30 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Premium Treatment Menu</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-wide">Services & Pricing</h1>
          <p className="text-sm text-muted-text">
            Explore our curated menu of hair artistry and premium beauty treatments. All prices are transparent and adjustable from the admin panel.
          </p>
        </div>

        {/* Pricing Layout */}
        <div className="space-y-20">
          {categories.map((category) => (
            <div key={category.id} className="space-y-8">
              {/* Category Heading */}
              <div className="flex items-center space-x-3 border-b border-glass-border pb-4">
                {category.slug === 'hair-cutting' ? (
                  <Scissors className="h-6 w-6 text-gold" />
                ) : (
                  <Sparkles className="h-6 w-6 text-gold" />
                )}
                <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-wide text-gold">
                  {category.name}
                </h2>
              </div>

              {/* Service Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {category.services && category.services.length > 0 ? (
                  category.services.map((service) => (
                    <div 
                      key={service.id} 
                      className="glass-panel hover:border-gold/30 transition-all duration-300 rounded-2xl p-6 flex items-start justify-between gap-4 group hover:shadow-lg"
                    >
                      <div className="space-y-2 flex-grow">
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-lg font-bold group-hover:text-gold transition-colors">
                            {service.name}
                          </h3>
                        </div>
                        <p className="text-xs text-muted-text leading-relaxed line-clamp-2">
                          {service.description || 'Premium custom tailored treatment from our master stylists.'}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-muted-text pt-2">
                          <Clock className="h-3.5 w-3.5 text-gold/60" />
                          <span>{service.duration} mins</span>
                        </div>
                      </div>
                      
                      {/* Price Tag & CTA */}
                      <div className="text-right flex flex-col justify-between items-end h-full shrink-0 min-w-[100px] border-l border-glass-border pl-4">
                        <span className="font-serif text-xl font-black text-gold">
                          ${service.price}
                        </span>
                        <Link
                          href={`/booking?serviceId=${service.id}`}
                          className="mt-6 inline-flex items-center space-x-1 text-xs font-semibold text-foreground group-hover:text-gold transition-colors"
                        >
                          <span>Book</span>
                          <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-10 text-muted-text text-sm">
                    No services registered under this category yet.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Warning Card */}
        <div className="mt-16 glass-panel border-gold/20 bg-gold/5 p-6 rounded-2xl max-w-2xl mx-auto text-center space-y-2">
          <p className="text-xs text-muted-text">
            Looking for something custom or a full day package? We offer bespoke appointments tailored to private events, weddings, or style makeovers.
          </p>
          <Link href="/contact" className="inline-flex items-center text-xs font-semibold text-gold hover:text-gold-hover">
            <span>Contact Salon Coordinator</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>

      </div>
    </div>
  );
}

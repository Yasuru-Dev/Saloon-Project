'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, ChevronLeft, ChevronRight, Scissors, Eye } from 'lucide-react';

interface GalleryImage {
  id: string;
  url: string;
  publicId: string;
  category: string; // HAIR_CUTTING or BEAUTY_SALON
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'HAIR_CUTTING' | 'BEAUTY_SALON'>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await fetch('/api/admin/gallery');
        if (res.ok) {
          const data = await res.json();
          setImages(data);
        }
      } catch (err) {
        console.error('Failed to load gallery images', err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  const filteredImages = filter === 'ALL'
    ? images
    : images.filter(img => img.category === filter);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIdx === null) return;
    setLightboxIdx(prev => (prev === 0 ? filteredImages.length - 1 : prev! - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIdx === null) return;
    setLightboxIdx(prev => (prev === filteredImages.length - 1 ? 0 : prev! + 1));
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-gold/30 bg-gold/10 text-gold text-xs font-semibold uppercase tracking-widest">
            <Eye className="h-3.5 w-3.5" />
            <span>Salon Style Gallery</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-wide">Our Portfolios</h1>
          <p className="text-sm text-muted-text">
            Witness the transformations. Discover modern haircuts, precision beard shaves, and luxury beauty makeovers curated by HAIR PORT.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center items-center space-x-4 mb-12">
          {[
            { id: 'ALL', name: 'All Work', icon: null },
            { id: 'HAIR_CUTTING', name: 'Hair Cutting', icon: Scissors },
            { id: 'BEAUTY_SALON', name: 'Beauty Salon', icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setFilter(tab.id as any);
                  setLightboxIdx(null);
                }}
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 border ${
                  isActive
                    ? 'bg-gold text-black border-gold shadow-md'
                    : 'bg-transparent text-foreground/80 border-glass-border hover:border-gold/40'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-20 text-muted-text text-sm">
            Opening the lookbook portfolio...
          </div>
        ) : filteredImages.length > 0 ? (
          <motion.div 
            layout 
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredImages.map((img, idx) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={img.id}
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative h-80 rounded-2xl overflow-hidden border border-glass-border hover:border-gold/45 cursor-pointer shadow-lg transition-colors duration-300"
                >
                  <img
                    src={img.url}
                    alt={`${img.category} transformation`}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="p-3 rounded-full bg-gold text-black transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <Eye className="h-5 w-5" />
                    </div>
                  </div>
                  <span className="absolute bottom-4 left-4 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-black/60 border border-glass-border text-gold">
                    {img.category.replace('_', ' ')}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-20 text-muted-text text-sm glass-panel rounded-2xl max-w-md mx-auto">
            No transformations showcased in this portfolio yet. Check back soon!
          </div>
        )}

        {/* Lightbox Viewer */}
        <AnimatePresence>
          {lightboxIdx !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIdx(null)}
              className="fixed inset-0 bg-black/95 z-55 flex items-center justify-center p-4 backdrop-blur-md"
            >
              {/* Close Button */}
              <button
                onClick={() => setLightboxIdx(null)}
                className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close viewer"
              >
                <X className="h-6 w-6" />
              </button>

              {/* Navigation Arrows */}
              <button
                onClick={handlePrev}
                className="absolute left-6 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <button
                onClick={handleNext}
                className="absolute right-6 p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>

              {/* Image Frame */}
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl max-h-[80vh] w-full h-full flex items-center justify-center"
              >
                <img
                  src={filteredImages[lightboxIdx].url}
                  alt="Full screen view"
                  className="object-contain max-w-full max-h-full rounded-lg"
                />
                
                {/* Info Overlay */}
                <div className="absolute bottom-4 left-4 right-4 text-center">
                  <span className="text-[10px] font-bold tracking-widest uppercase bg-gold text-black px-3 py-1 rounded-full shadow-lg">
                    {filteredImages[lightboxIdx].category.replace('_', ' ')}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

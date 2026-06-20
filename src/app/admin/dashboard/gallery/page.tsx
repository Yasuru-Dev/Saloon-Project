'use client';

import React, { useState, useEffect } from 'react';
import { 
  Upload, Trash2, Loader2, Sparkles, Scissors, Info, 
  Image as ImageIcon, CheckCircle, AlertTriangle
} from 'lucide-react';

interface GalleryImage {
  id: string;
  url: string;
  publicId: string;
  category: string;
}

export default function GalleryAdminPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [category, setCategory] = useState('HAIR_CUTTING');
  const [file, setFile] = useState<File | null>(null);
  
  // Local fallback mock input
  const [mockUrl, setMockUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const fetchImages = async () => {
    try {
      const res = await fetch('/api/admin/gallery');
      if (res.ok) {
        const data = await res.json();
        setImages(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // Perform secure client-side direct Cloudinary upload using signature
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    // Fallback: If pasting mock url directly
    if (mockUrl) {
      setUploading(true);
      try {
        const res = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: mockUrl,
            publicId: `mock-${Date.now()}`,
            category
          })
        });

        if (res.ok) {
          setMockUrl('');
          setStatusMsg({ type: 'success', text: 'Mock image cataloged successfully!' });
          fetchImages();
        } else {
          const err = await res.json();
          setStatusMsg({ type: 'error', text: err.error || 'Failed to save mock image.' });
        }
      } catch (err) {
        setStatusMsg({ type: 'error', text: 'Error cataloging mock image.' });
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!file) {
      setStatusMsg({ type: 'error', text: 'Please select an image file or paste an image URL.' });
      return;
    }

    setUploading(true);
    try {
      // 1. Get upload signature from server
      const resSign = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sign' })
      });

      const signData = await resSign.json();
      if (!resSign.ok) throw new Error(signData.error || 'Signature generation failed');

      if (signData.mock) {
        // If credentials are mock, instruct testing fallback
        setStatusMsg({ 
          type: 'error', 
          text: 'Cloudinary credentials are not configured in your .env file yet. Please use the Unsplash URL field below to test image submissions.' 
        });
        setUploading(false);
        return;
      }

      // 2. Perform direct upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', signData.timestamp.toString());
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);
      formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'hairport_unsigned');

      const resCloud = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );

      const cloudData = await resCloud.json();
      if (!resCloud.ok) throw new Error(cloudData.error?.message || 'Cloudinary file upload failed.');

      // 3. Save details to database
      const resSave = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: cloudData.secure_url,
          publicId: cloudData.public_id,
          category
        })
      });

      if (resSave.ok) {
        setFile(null);
        setStatusMsg({ type: 'success', text: 'Image uploaded and registered successfully!' });
        fetchImages();
      } else {
        const err = await resSave.json();
        throw new Error(err.error || 'Registration failed.');
      }
    } catch (err: any) {
      console.error(err);
      setStatusMsg({ type: 'error', text: err.message || 'Error occurred during image upload.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, publicId: string) => {
    if (!confirm('Are you sure you want to delete this gallery image? This will remove it from both DB and Cloudinary.')) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/gallery?id=${id}&publicId=${publicId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setImages(prev => prev.filter(img => img.id !== id));
      }
    } catch (e) {
      console.error(e);
      alert('Failed to delete image.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <Loader2 className="h-8 w-8 text-gold animate-spin" />
          <p className="text-xs text-muted-text">Opening gallery portfolio manager...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-wide">Gallery Management</h1>
        <p className="text-xs text-muted-text mt-1">Upload lookbook photos directly to Cloudinary and catalog them into portfolio categories.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Upload Form Panel (Left) */}
        <div className="lg:col-span-4">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full relative overflow-hidden">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3 flex items-center space-x-2">
              <Upload className="h-4.5 w-4.5 text-gold" />
              <span>Add Image</span>
            </h2>

            <form onSubmit={handleUpload} className="space-y-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Gallery Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                >
                  <option value="HAIR_CUTTING">Hair Cutting Gallery</option>
                  <option value="BEAUTY_SALON">Beauty Salon Gallery</option>
                </select>
              </div>

              {/* File Upload Selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-muted-text uppercase tracking-wider">Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full bg-[#121622] border border-glass-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-gold file:bg-gold/25 file:text-gold file:border-0 file:rounded file:px-2.5 file:py-1 file:text-[10px] file:font-semibold cursor-pointer"
                />
              </div>

              {/* Fallback Simulator */}
              <div className="border border-glass-border/40 p-4 rounded-xl space-y-2 bg-background/50">
                <h4 className="text-[10px] font-bold text-gold uppercase flex items-center">
                  <Info className="h-3.5 w-3.5 mr-1" />
                  <span>Local testing fallback</span>
                </h4>
                <p className="text-[9px] text-muted-text leading-relaxed">
                  No Cloudinary credentials? Paste any image web URL (e.g. from Unsplash) to simulate the database cataloging process instantly:
                </p>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={mockUrl}
                  onChange={(e) => setMockUrl(e.target.value)}
                  className="w-full bg-[#121622]/80 border border-glass-border rounded-lg px-2.5 py-1.5 text-[10px] text-foreground focus:outline-none focus:border-gold"
                />
              </div>

              {statusMsg.text && (
                <div className={`flex items-start space-x-2 text-xs p-3.5 rounded-xl border ${
                  statusMsg.type === 'success' 
                    ? 'border-green-500/20 bg-green-500/5 text-green-400' 
                    : 'border-red-500/20 bg-red-500/5 text-red-400'
                }`}>
                  {statusMsg.type === 'success' ? (
                    <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 rounded-xl bg-gold hover:bg-gold-hover text-black text-xs font-bold uppercase transition-colors flex items-center justify-center space-x-1"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-black" />
                    <span>Uploading lookbook...</span>
                  </>
                ) : (
                  <span>Upload Look</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Gallery Preview Panel (Right) */}
        <div className="lg:col-span-8">
          <div className="glass-panel p-6 rounded-2xl space-y-5 h-full">
            <h2 className="font-serif text-lg font-bold border-b border-glass-border pb-3">
              Showcased Lookbook Grid
            </h2>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1">
              {['HAIR_CUTTING', 'BEAUTY_SALON'].map((cat) => {
                const catImages = images.filter(img => img.category === cat);
                const catName = cat === 'HAIR_CUTTING' ? 'Hair Cutting portfolio' : 'Beauty Salon portfolio';
                const CatIcon = cat === 'HAIR_CUTTING' ? Scissors : Sparkles;

                return (
                  <div key={cat} className="space-y-3">
                    <div className="flex items-center space-x-2 text-gold font-serif font-bold text-sm border-b border-glass-border pb-1">
                      <CatIcon className="h-4 w-4" />
                      <span>{catName}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {catImages.length > 0 ? (
                        catImages.map((img) => (
                          <div 
                            key={img.id} 
                            className="group relative h-28 rounded-xl overflow-hidden border border-glass-border hover:border-gold/30 transition-colors"
                          >
                            <img
                              src={img.url}
                              alt="Look thumbnail"
                              className="object-cover w-full h-full"
                            />
                            
                            {/* Hover overlay delete */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button
                                onClick={() => handleDelete(img.id, img.publicId)}
                                disabled={deletingId === img.id}
                                className="p-2 rounded bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white transition-colors border border-red-500/30"
                              >
                                {deletingId === img.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-4 py-6 text-center text-[10px] text-muted-text italic">
                          No images uploaded under this showcase.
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

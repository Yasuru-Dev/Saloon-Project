import { prisma } from './prisma';

// Check if PostgreSQL is reachable
export async function checkDbConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    return false;
  }
}

// In-Memory Database Fallback cache
const globalCache = globalThis as unknown as {
  categories: any[];
  services: any[];
  bookings: any[];
  holidays: any[];
  galleryImages: any[];
  notifications: any[];
};

if (!globalCache.categories) {
  globalCache.categories = [
    { id: 'cat-1', name: 'Hair Cutting', slug: 'hair-cutting' },
    { id: 'cat-2', name: 'Beauty Salon', slug: 'beauty-salon' }
  ];
  
  globalCache.services = [
    // Hair Cutting
    { id: 's-1', name: "Men's Haircut", description: 'Classic and modern cuts tailored to your face shape.', price: 30, duration: 30, categoryId: 'cat-1' },
    { id: 's-2', name: "Women's Haircut", description: 'Premium cut, wash, and blow-dry experience.', price: 50, duration: 60, categoryId: 'cat-1' },
    { id: 's-3', name: 'Kids Haircut', description: 'Fun and quick haircuts for the little ones (under 12).', price: 20, duration: 30, categoryId: 'cat-1' },
    { id: 's-4', name: 'Beard Styling', description: 'Precision beard trim, shaping, and hot towel treatment.', price: 25, duration: 30, categoryId: 'cat-1' },
    { id: 's-5', name: 'Hair Coloring', description: 'Full color, highlights, or balayage with premium organic dyes.', price: 80, duration: 90, categoryId: 'cat-1' },
    { id: 's-6', name: 'Hair Treatments', description: 'Deep conditioning, keratin therapy, and scalp rejuvenation.', price: 60, duration: 45, categoryId: 'cat-1' },
    // Beauty Salon
    { id: 's-7', name: 'Facial Treatments', description: 'Hydrating, anti-aging, or deep cleansing organic facial.', price: 70, duration: 45, categoryId: 'cat-2' },
    { id: 's-8', name: 'Makeup Services', description: 'Professional makeup for events, photoshoots, or parties.', price: 90, duration: 60, categoryId: 'cat-2' },
    { id: 's-9', name: 'Bridal Packages', description: 'Ultimate bridal hair, makeup, and skin glow experience.', price: 250, duration: 120, categoryId: 'cat-2' },
    { id: 's-10', name: 'Manicure', description: 'Nail shaping, cuticle care, and luxury polish application.', price: 35, duration: 30, categoryId: 'cat-2' },
    { id: 's-11', name: 'Pedicure', description: 'Relaxing foot soak, scrub, nail shaping, and massage.', price: 45, duration: 45, categoryId: 'cat-2' },
    { id: 's-12', name: 'Skin Care Treatments', description: 'Advanced microdermabrasion or chemical peel treatments.', price: 85, duration: 60, categoryId: 'cat-2' }
  ];
  
  globalCache.bookings = [];
  globalCache.holidays = [];
  globalCache.galleryImages = [
    { id: 'img-1', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=600&auto=format&fit=crop', publicId: 'h-1', category: 'HAIR_CUTTING' },
    { id: 'img-2', url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=600&auto=format&fit=crop', publicId: 'h-2', category: 'HAIR_CUTTING' },
    { id: 'img-3', url: 'https://images.unsplash.com/photo-1621574539437-4b7cb63120b8?q=80&w=600&auto=format&fit=crop', publicId: 'b-1', category: 'BEAUTY_SALON' },
    { id: 'img-4', url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=600&auto=format&fit=crop', publicId: 'b-2', category: 'BEAUTY_SALON' }
  ];
  
  globalCache.notifications = [
    { id: 'not-1', message: 'Welcome to HAIR PORT Admin Dashboard!', type: 'GENERAL', read: false, createdAt: new Date() }
  ];
}

// Helper methods to abstract DB / Cache interactions

export async function getCategories() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
  }
  return globalCache.categories;
}

export async function getCategoriesWithServices() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.category.findMany({
      include: {
        services: {
          orderBy: { name: 'asc' }
        }
      },
      orderBy: { name: 'asc' }
    });
  }
  
  // Return cached categories populated with cached services
  return globalCache.categories.map(cat => ({
    ...cat,
    services: globalCache.services.filter(s => s.categoryId === cat.id)
  }));
}

export async function getServices() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.service.findMany({
      include: { category: true },
      orderBy: { name: 'asc' }
    });
  }
  return globalCache.services.map(s => ({
    ...s,
    category: globalCache.categories.find(c => c.id === s.categoryId)
  }));
}

export async function upsertService(data: { id?: string; name: string; description?: string; price: number; duration: number; categoryId: string }) {
  const connected = await checkDbConnection();
  if (connected) {
    if (data.id) {
      return prisma.service.update({
        where: { id: data.id },
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          duration: data.duration,
          categoryId: data.categoryId
        }
      });
    } else {
      return prisma.service.create({
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          duration: data.duration,
          categoryId: data.categoryId
        }
      });
    }
  }

  if (data.id) {
    const idx = globalCache.services.findIndex(s => s.id === data.id);
    if (idx !== -1) {
      globalCache.services[idx] = { ...globalCache.services[idx], ...data };
      return globalCache.services[idx];
    }
  }
  const newService = {
    id: `s-${Date.now()}`,
    name: data.name,
    description: data.description || '',
    price: data.price,
    duration: data.duration,
    categoryId: data.categoryId
  };
  globalCache.services.push(newService);
  return newService;
}

export async function deleteService(id: string) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.service.delete({ where: { id } });
  }
  globalCache.services = globalCache.services.filter(s => s.id !== id);
  return { id };
}

// Bookings
export async function getBookings() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.booking.findMany({
      include: { service: { include: { category: true } } },
      orderBy: { date: 'asc' }
    });
  }
  return globalCache.bookings.map(b => ({
    ...b,
    service: globalCache.services.find(s => s.id === b.serviceId) ? {
      ...globalCache.services.find(s => s.id === b.serviceId),
      category: globalCache.categories.find(c => c.id === globalCache.services.find(s => s.id === b.serviceId).categoryId)
    } : null
  }));
}

export async function createBooking(data: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  notes?: string;
  date: string;
  timeSlot: string;
  serviceId: string;
}) {
  const connected = await checkDbConnection();
  const bookingData = {
    ...data,
    status: 'PENDING'
  };

  // Add a notification for admin
  const notificationMsg = `New booking requested by ${data.customerName} for ${data.date} at ${data.timeSlot}`;
  await createNotification(notificationMsg, 'BOOKING_NEW');

  if (connected) {
    return prisma.booking.create({
      data: bookingData
    });
  }

  const newBooking = {
    id: `b-${Date.now()}`,
    ...bookingData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  globalCache.bookings.push(newBooking);
  return newBooking;
}

export async function updateBookingStatus(id: string, status: string) {
  const connected = await checkDbConnection();
  
  const notificationMsg = `Booking ${id.slice(0, 8)} status updated to ${status}`;
  await createNotification(notificationMsg, 'BOOKING_UPDATE');

  if (connected) {
    return prisma.booking.update({
      where: { id },
      data: { status }
    });
  }

  const idx = globalCache.bookings.findIndex(b => b.id === id);
  if (idx !== -1) {
    globalCache.bookings[idx].status = status;
    globalCache.bookings[idx].updatedAt = new Date();
    return globalCache.bookings[idx];
  }
  return null;
}

// Holidays
export async function getHolidays() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.holiday.findMany({
      orderBy: { date: 'asc' }
    });
  }
  return globalCache.holidays;
}

export async function addHoliday(date: string, description?: string, isBlocked: boolean = true) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.holiday.upsert({
      where: { date },
      update: { description, isBlocked },
      create: { date, description, isBlocked }
    });
  }

  const idx = globalCache.holidays.findIndex(h => h.date === date);
  if (idx !== -1) {
    globalCache.holidays[idx] = { ...globalCache.holidays[idx], description, isBlocked };
    return globalCache.holidays[idx];
  }

  const newHoliday = {
    id: `h-${Date.now()}`,
    date,
    description: description || '',
    isBlocked
  };
  globalCache.holidays.push(newHoliday);
  return newHoliday;
}

export async function deleteHoliday(id: string) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.holiday.delete({ where: { id } });
  }
  globalCache.holidays = globalCache.holidays.filter(h => h.id !== id);
  return { id };
}

// Gallery Images
export async function getGalleryImages() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.galleryImage.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }
  return globalCache.galleryImages;
}

export async function addGalleryImage(url: string, publicId: string, category: string) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.galleryImage.create({
      data: { url, publicId, category }
    });
  }

  const newImage = {
    id: `img-${Date.now()}`,
    url,
    publicId,
    category,
    createdAt: new Date()
  };
  globalCache.galleryImages.unshift(newImage);
  return newImage;
}

export async function deleteGalleryImage(id: string) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.galleryImage.delete({ where: { id } });
  }
  globalCache.galleryImages = globalCache.galleryImages.filter(img => img.id !== id);
  return { id };
}

// Notifications
export async function getNotifications() {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  }
  return globalCache.notifications;
}

export async function createNotification(message: string, type: string = 'INFO') {
  const connected = await checkDbConnection();
  if (connected) {
    try {
      return await prisma.notification.create({
        data: { message, type }
      });
    } catch (e) {
      // Ignore if DB write fails during notification creation
    }
  }

  const newNot = {
    id: `not-${Date.now()}`,
    message,
    type,
    read: false,
    createdAt: new Date()
  };
  globalCache.notifications.unshift(newNot);
  return newNot;
}

export async function markNotificationAsRead(id: string) {
  const connected = await checkDbConnection();
  if (connected) {
    return prisma.notification.update({
      where: { id },
      data: { read: true }
    });
  }

  const idx = globalCache.notifications.findIndex(n => n.id === id);
  if (idx !== -1) {
    globalCache.notifications[idx].read = true;
    return globalCache.notifications[idx];
  }
  return null;
}

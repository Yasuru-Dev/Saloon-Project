import { NextResponse } from 'next/server';
import { getBookings, getHolidays } from '@/lib/db-helper';

const DEFAULT_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date'); // YYYY-MM-DD

    if (!date) {
      return NextResponse.json({ error: 'Date query parameter is required.' }, { status: 400 });
    }

    // 1. Check if the date is a holiday/blocked date
    const holidays = await getHolidays();
    const isHoliday = holidays.some(h => h.date === date && h.isBlocked);
    if (isHoliday) {
      return NextResponse.json({ slots: [] }); // No slots available
    }

    // 2. Fetch current day's bookings
    const bookings = await getBookings();
    const activeBookings = bookings.filter(b => b.date === date && b.status !== 'CANCELLED');

    // 3. Filter slots
    const bookedSlots = activeBookings.map(b => b.timeSlot);
    
    // Also block past times if date is today
    const todayStr = new Date().toISOString().split('T')[0];
    let slots = [...DEFAULT_SLOTS];

    if (date === todayStr) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      
      slots = slots.filter(slot => {
        const [slotHour, slotMin] = slot.split(':').map(Number);
        if (slotHour < currentHour) return false;
        if (slotHour === currentHour && slotMin <= currentMin) return false;
        return true;
      });
    }

    // Filter out already booked slots
    const availableSlots = slots.filter(slot => !bookedSlots.includes(slot));

    return NextResponse.json({ slots: availableSlots });
  } catch (error) {
    console.error('API Slots GET error:', error);
    return NextResponse.json({ error: 'Failed to calculate available slots.' }, { status: 500 });
  }
}

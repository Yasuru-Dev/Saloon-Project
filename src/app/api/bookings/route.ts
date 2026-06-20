import { NextResponse } from 'next/server';
import { createBooking, getBookings, getHolidays } from '@/lib/db-helper';
import { auth } from '@/auth';

// Create a new booking
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerName, customerEmail, customerPhone, notes, date, timeSlot, serviceId } = body;

    // Validation
    if (!customerName || !customerEmail || !date || !timeSlot || !serviceId) {
      return NextResponse.json(
        { error: 'Required fields are missing: customerName, customerEmail, date, timeSlot, serviceId' },
        { status: 400 }
      );
    }

    // 1. Check if the date is a blocked holiday
    const holidays = await getHolidays();
    const isHoliday = holidays.some(h => h.date === date && h.isBlocked);
    if (isHoliday) {
      return NextResponse.json(
        { error: 'The selected date is currently blocked or is a holiday. Bookings are not allowed.' },
        { status: 400 }
      );
    }

    // 2. Check if the timeSlot is already booked for this service/time slot
    const bookings = await getBookings();
    const isSlotTaken = bookings.some(
      b => b.date === date && b.timeSlot === timeSlot && b.status !== 'CANCELLED'
    );

    if (isSlotTaken) {
      return NextResponse.json(
        { error: 'The selected time slot is already booked. Please choose another slot.' },
        { status: 400 }
      );
    }

    // 3. Create the booking
    const booking = await createBooking({
      customerName,
      customerEmail,
      customerPhone,
      notes,
      date,
      timeSlot,
      serviceId
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (error: any) {
    console.error('API Bookings POST error:', error);
    return NextResponse.json({ error: 'An error occurred while placing the booking.' }, { status: 500 });
  }
}

// Get all bookings (Secured - Admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!session || (session.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookings = await getBookings();
    return NextResponse.json(bookings);
  } catch (error) {
    console.error('API Bookings GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve bookings.' }, { status: 500 });
  }
}

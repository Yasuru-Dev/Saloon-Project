import { NextResponse } from 'next/server';
import { getBookings, updateBookingStatus } from '@/lib/db-helper';
import { auth } from '@/auth';

async function checkAdminAuth() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return false;
  }
  return true;
}

export async function GET(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('export');

    const bookings = await getBookings();

    if (mode === 'csv') {
      // Generate CSV file
      const headers = ['Booking ID', 'Customer Name', 'Email', 'Phone', 'Date', 'Time Slot', 'Service', 'Price ($)', 'Status', 'Notes'];
      const rows = bookings.map(b => [
        b.id,
        b.customerName,
        b.customerEmail,
        b.customerPhone || 'N/A',
        b.date,
        b.timeSlot,
        b.service?.name || 'N/A',
        b.service?.price || 0,
        b.status,
        (b.notes || '').replace(/"/g, '""') // escape double quotes
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      return new Response(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="hairport_bookings_report.csv"'
        }
      });
    }

    return NextResponse.json(bookings);
  } catch (error) {
    console.error('API Admin Bookings GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve bookings.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Missing required arguments: id, status' }, { status: 400 });
    }

    const booking = await updateBookingStatus(id, status);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error('API Admin Bookings PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update booking.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getBookings } from '@/lib/db-helper';

export async function GET() {
  try {
    const bookings = await getBookings();
    
    // Get today's date string YYYY-MM-DD
    const today = new Date();
    // Adjust for timezone offset to get local date string YYYY-MM-DD
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    const todayStr = localToday.toISOString().split('T')[0];

    // Filter today's active approved bookings
    const todayBookings = bookings
      .filter(b => b.date === todayStr && b.status !== 'CANCELLED')
      .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));

    // Get current time to classify status
    const currentHour = today.getHours();
    const currentMinute = today.getMinutes();
    const currentTimeVal = currentHour * 60 + currentMinute;

    const list = todayBookings.map(b => {
      const [sh, sm] = b.timeSlot.split(':').map(Number);
      const slotTimeVal = sh * 60 + sm;
      const duration = b.service?.duration || 60;
      
      let status = 'WAITING'; // Default
      
      if (b.status === 'COMPLETED') {
        status = 'COMPLETED';
      } else if (currentTimeVal >= slotTimeVal && currentTimeVal < slotTimeVal + duration) {
        status = 'IN_PROGRESS';
      } else if (currentTimeVal >= slotTimeVal + duration) {
        status = 'COMPLETED';
      }

      // Privacy mask for customer name
      const nameParts = b.customerName.trim().split(' ');
      const maskedName = nameParts.length > 1 
        ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0]}.`
        : nameParts[0];

      return {
        id: b.id,
        timeSlot: b.timeSlot,
        customerName: maskedName,
        serviceName: b.service?.name || 'Styling Service',
        status
      };
    });

    // Extract current, next, and waiting count
    const inProgress = list.find(item => item.status === 'IN_PROGRESS');
    const waitingList = list.filter(item => item.status === 'WAITING');
    const completedList = list.filter(item => item.status === 'COMPLETED');

    const currentService = inProgress || null;
    const nextService = waitingList[0] || null;
    const waitingCount = waitingList.length;

    return NextResponse.json({
      currentService,
      nextService,
      waitingCount,
      list
    });
  } catch (error) {
    console.error('API Queue GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve online queue status.' }, { status: 500 });
  }
}

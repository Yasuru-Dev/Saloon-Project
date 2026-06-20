import { NextResponse } from 'next/server';
import { getNotifications, createNotification, markNotificationAsRead } from '@/lib/db-helper';
import { auth } from '@/auth';

async function checkAdminAuth() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return false;
  }
  return true;
}

// GET alerts
export async function GET() {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const alerts = await getNotifications();
    return NextResponse.json(alerts);
  } catch (error) {
    console.error('API Notifications GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve notifications.' }, { status: 500 });
  }
}

// PATCH mark all alerts as read
export async function PATCH() {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const alerts = await getNotifications();
    const unreadAlerts = alerts.filter(a => !a.read);
    
    // Mark all unread as read
    for (const a of unreadAlerts) {
      await markNotificationAsRead(a.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Notifications PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update notifications.' }, { status: 500 });
  }
}

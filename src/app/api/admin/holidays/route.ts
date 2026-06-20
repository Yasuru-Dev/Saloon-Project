import { NextResponse } from 'next/server';
import { getHolidays, addHoliday, deleteHoliday } from '@/lib/db-helper';
import { auth } from '@/auth';

async function checkAdminAuth() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return false;
  }
  return true;
}

// GET holidays (accessible by public booking form to disable dates, and admin panel)
export async function GET() {
  try {
    const holidays = await getHolidays();
    return NextResponse.json(holidays);
  } catch (error) {
    console.error('API Holidays GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve holidays.' }, { status: 500 });
  }
}

// POST create/update a holiday block (Secured)
export async function POST(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { date, description, isBlocked } = body;

    if (!date) {
      return NextResponse.json({ error: 'Date field is required' }, { status: 400 });
    }

    const holiday = await addHoliday(date, description, isBlocked !== false);
    return NextResponse.json({ success: true, holiday }, { status: 201 });
  } catch (error) {
    console.error('API Holidays POST error:', error);
    return NextResponse.json({ error: 'Failed to block date.' }, { status: 500 });
  }
}

// DELETE a holiday block (Secured)
export async function DELETE(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Holiday entry ID is required' }, { status: 400 });
    }

    await deleteHoliday(id);
    return NextResponse.json({ success: true, message: 'Holiday block removed' });
  } catch (error) {
    console.error('API Holidays DELETE error:', error);
    return NextResponse.json({ error: 'Failed to remove holiday block.' }, { status: 500 });
  }
}

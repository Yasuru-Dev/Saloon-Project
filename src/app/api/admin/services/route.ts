import { NextResponse } from 'next/server';
import { getServices, upsertService, deleteService } from '@/lib/db-helper';
import { auth } from '@/auth';

// Middleware auth check helper
async function checkAdminAuth() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return false;
  }
  return true;
}

export async function GET() {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const services = await getServices();
    return NextResponse.json(services);
  } catch (error) {
    console.error('API Admin Services GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve services.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, price, duration, categoryId } = body;

    if (!name || price === undefined || duration === undefined || !categoryId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const service = await upsertService({
      name,
      description,
      price: parseFloat(price),
      duration: parseInt(duration),
      categoryId
    });

    return NextResponse.json({ success: true, service }, { status: 201 });
  } catch (error) {
    console.error('API Admin Services POST error:', error);
    return NextResponse.json({ error: 'Failed to create service.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, name, description, price, duration, categoryId } = body;

    if (!id || !name || price === undefined || duration === undefined || !categoryId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const service = await upsertService({
      id,
      name,
      description,
      price: parseFloat(price),
      duration: parseInt(duration),
      categoryId
    });

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error('API Admin Services PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update service.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Service ID is required' }, { status: 400 });
    }

    await deleteService(id);
    return NextResponse.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('API Admin Services DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete service.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getGalleryImages, addGalleryImage, deleteGalleryImage } from '@/lib/db-helper';
import { auth } from '@/auth';
import { v2 as cloudinary } from 'cloudinary';

async function checkAdminAuth() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    return false;
  }
  return true;
}

const hasCloudinaryCredentials =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (hasCloudinaryCredentials) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// GET gallery images (Publicly accessible)
export async function GET() {
  try {
    const images = await getGalleryImages();
    return NextResponse.json(images);
  } catch (error) {
    console.error('API Gallery GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve gallery images.' }, { status: 500 });
  }
}

// POST register a new image / generate signature for upload (Secured)
export async function POST(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, url, publicId, category } = body;

    // Signature request
    if (action === 'sign') {
      if (!hasCloudinaryCredentials) {
        // Fallback for testing signature mock
        return NextResponse.json({
          mock: true,
          timestamp: Math.round(new Date().getTime() / 1000),
          signature: 'mock_signature'
        });
      }

      const timestamp = Math.round(new Date().getTime() / 1000);
      const paramsToSign = {
        timestamp,
        folder: 'hairport_gallery'
      };

      const signature = cloudinary.utils.api_sign_request(
        paramsToSign,
        process.env.CLOUDINARY_API_SECRET!
      );

      return NextResponse.json({
        timestamp,
        signature,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        folder: 'hairport_gallery'
      });
    }

    // Save image info
    if (!url || !publicId || !category) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const image = await addGalleryImage(url, publicId, category);
    return NextResponse.json({ success: true, image }, { status: 201 });
  } catch (error) {
    console.error('API Gallery POST error:', error);
    return NextResponse.json({ error: 'Failed to process gallery action.' }, { status: 500 });
  }
}

// DELETE image from DB and Cloudinary (Secured)
export async function DELETE(request: Request) {
  try {
    const isAuthorized = await checkAdminAuth();
    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const publicId = searchParams.get('publicId');

    if (!id || !publicId) {
      return NextResponse.json({ error: 'Missing id or publicId parameters' }, { status: 400 });
    }

    // Try deleting from Cloudinary if credentials exist and it's not a mock publicId
    if (hasCloudinaryCredentials && !publicId.startsWith('h-') && !publicId.startsWith('b-')) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (cErr) {
        console.error('Cloudinary destroy error:', cErr);
        // Continue database delete even if Cloudinary fails
      }
    }

    await deleteGalleryImage(id);
    return NextResponse.json({ success: true, message: 'Gallery image removed successfully' });
  } catch (error) {
    console.error('API Gallery DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete gallery image.' }, { status: 500 });
  }
}

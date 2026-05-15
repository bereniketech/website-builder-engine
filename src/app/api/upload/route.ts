import { type NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { generateId } from '@/lib/generate-id';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('file');

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: 'No file provided. Send a "file" field in FormData.' }, { status: 400 });
  }

  // Validate MIME type
  const mimeType = file.type;
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: `Invalid file type "${mimeType}". Allowed: jpeg, png, webp, gif` },
      { status: 400 }
    );
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: `File too large (${Math.round(file.size / 1024 / 1024)}MB). Maximum size is 5MB` },
      { status: 413 }
    );
  }

  try {
    const ext = MIME_TO_EXT[mimeType] ?? 'jpg';
    const filename = `wbe-upload-${generateId('img')}.${ext}`;

    const blob = await put(filename, file, {
      access: 'public',
      contentType: mimeType,
    });

    return NextResponse.json({ url: blob.url }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[/api/upload] Error:', message);
    return NextResponse.json({ error: `Upload failed: ${message}` }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

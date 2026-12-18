import { NextResponse } from 'next/server';
import { readDataFile } from '@/lib/data';

const FILE = 'introduction.json';

export async function GET() {
  try {
    const data = await readDataFile<{ name?: string; title?: string; introduction?: string; shortDescription?: string; currentInterests?: string[]; additionalInfo?: Record<string, unknown> }>(FILE);
    if (!data) {
      return NextResponse.json({ error: 'Introduction data not found' }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to load introduction' }, { status: 500 });
  }
}

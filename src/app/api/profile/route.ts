import { NextResponse } from 'next/server';
import { readDataFile } from '@/lib/data';

const FILE = 'profile.json';

export async function GET() {
  try {
    const data = await readDataFile<Record<string, unknown>>(FILE);
    if (!data) {
      return NextResponse.json({ error: 'Profile data not found' }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

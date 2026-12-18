import { NextResponse } from 'next/server';
import { readDataFile } from '@/lib/data';

const FILE = 'projects.json';

export async function GET() {
  try {
    const data = await readDataFile<{ projects: unknown[] }>(FILE);
    if (!data || !Array.isArray(data.projects)) {
      return NextResponse.json({ projects: [] }, { status: 200 });
    }
    const sorted = [...(data.projects as unknown as { displayOrder?: number }[])].sort(
      (a: { displayOrder?: number }, b: { displayOrder?: number }) =>
        (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    );
    return NextResponse.json({ projects: sorted });
  } catch {
    return NextResponse.json({ projects: [] }, { status: 500 });
  }
}

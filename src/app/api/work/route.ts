import { NextResponse } from 'next/server';
import { readDataFile } from '@/lib/data';

const FILE = 'work.json';

export async function GET() {
  try {
    const data = await readDataFile<{ work: unknown[] }>(FILE);
    if (!data || !Array.isArray(data.work)) {
      return NextResponse.json({ work: [] }, { status: 200 });
    }
    const sorted = [...(data.work as unknown as { displayOrder?: number }[])].sort(
      (a: { displayOrder?: number }, b: { displayOrder?: number }) =>
        (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
    );
    return NextResponse.json({ work: sorted });
  } catch {
    return NextResponse.json({ work: [] }, { status: 500 });
  }
}

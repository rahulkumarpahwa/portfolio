import fs from 'fs/promises';
import path from 'path';

const PUBLIC_DATA_DIR = path.join(process.cwd(), 'public', 'data');

export async function readDataFile<T = unknown>(fileName: string): Promise<T | null> {
  try {
    const filePath = path.join(PUBLIC_DATA_DIR, fileName);
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function writeDataFile<T = unknown>(fileName: string, data: T): Promise<void> {
  const filePath = path.join(PUBLIC_DATA_DIR, fileName);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export function expandPath(inputPath: string): string {
  if (inputPath.startsWith('~')) {
    return path.join(os.homedir(), inputPath.slice(1));
  }
  return path.resolve(inputPath);
}

export function validatePath(inputPath: string): boolean {
  try {
    const expandedPath = expandPath(inputPath);
    // Check if path exists
    if (!fs.existsSync(expandedPath)) {
      return false;
    }
    // Check if it's a directory
    const stats = fs.statSync(expandedPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

export function createDirectory(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

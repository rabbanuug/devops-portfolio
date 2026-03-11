import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';

/**
 * Optimizes an image:
 * - Resizes to max 1200px width (if larger)
 * - Converts to WebP format
 * - Deletes original if format changed
 * @param filename Original filename in /app/uploads
 * @returns New filename (likely .webp)
 */
export async function optimizeImage(filename: string): Promise<string> {
  const uploadsDir = '/app/uploads';
  const inputPath = path.join(uploadsDir, filename);
  const { name, ext } = path.parse(filename);
  
  // If already webp and small, we could skip, but re-compressing is fine
  const outputFilename = `${name}.webp`;
  const outputPath = path.join(uploadsDir, outputFilename);

  try {
    await sharp(inputPath)
      .resize(1200, undefined, { 
        withoutEnlargement: true,
        fit: 'inside'
      })
      .webp({ quality: 80 })
      .toFile(outputPath);

    // If we created a new file, delete the old one
    if (ext.toLowerCase() !== '.webp') {
      await fs.unlink(inputPath).catch(() => {}); // Ignore errors if already gone
    }

    return outputFilename;
  } catch (err) {
    console.error(`[ImageOpt] Failed to optimize ${filename}:`, err);
    return filename; // Fallback to original
  }
}

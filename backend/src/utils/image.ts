import sharp from 'sharp';

export async function toPngBuffer(buffer: Buffer, mimetype: string): Promise<Buffer> {
  if (mimetype === 'image/svg+xml' || mimetype === 'image/svg') {
    return sharp(buffer).png().toBuffer();
  }
  return buffer;
}

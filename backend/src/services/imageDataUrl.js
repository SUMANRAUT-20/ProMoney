const IMAGE_DATA_URL = /^data:image\/(jpe?g|png|webp);base64,([A-Za-z0-9+/\s]+={0,2})$/i;

export function isRasterImageDataUrl(value) {
  const match = IMAGE_DATA_URL.exec(value.trimEnd());
  if (!match) return false;

  const header = Buffer.from(match[2], 'base64').subarray(0, 12);
  switch (match[1].toLowerCase()) {
    case 'jpg':
    case 'jpeg':
      return header.subarray(0, 3).toString('hex') === 'ffd8ff';
    case 'png':
      return header.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    case 'webp':
      return header.subarray(0, 4).toString('ascii') === 'RIFF'
        && header.subarray(8, 12).toString('ascii') === 'WEBP';
  }
}

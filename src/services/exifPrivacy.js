/**
 * Pure-JS Client-Side Binary JPEG EXIF/GPS Privacy Shield & 0-Byte Stripper.
 *
 * WHY THIS MATTERS FOR RURAL MYANMAR WOMEN:
 * - Phone cameras silently embed exact home GPS coordinates (latitude/longitude)
 *   and device info inside JPEG APP1 EXIF metadata. Sharing that photo on Facebook
 *   or Viber can expose a woman's home location.
 * - This module parses raw JPEG binary bytes directly in the browser (zero uploads),
 *   detects real EXIF/GPS tags, strips ALL metadata to 0 bytes via HTML5 Canvas
 *   re-encoding, and re-scans the stripped JPEG binary to verify 0 bytes remain.
 */

function readAscii(view, offset, length) {
  let out = '';
  const max = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < max; i += 1) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view, offset, littleEndian) {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

function readDms(view, offset, littleEndian) {
  const deg = readRational(view, offset, littleEndian);
  const min = readRational(view, offset + 8, littleEndian);
  const sec = readRational(view, offset + 16, littleEndian);
  return deg + min / 60 + sec / 3600;
}

/**
 * Parses a raw JPEG ArrayBuffer to detect APP1 EXIF bytes, camera make/model,
 * and embedded GPS coordinates. Works 100% locally in the browser.
 */
/**
 * Parses a standard TIFF EXIF header starting at `tiffStart` inside a DataView
 * to extract camera make/model and GPS latitude/longitude coordinates.
 * Shared by both JPEG APP1 EXIF and HEIC/HEIF embedded EXIF scanners.
 */
function parseTiffExif(view, tiffStart, result) {
  if (tiffStart + 8 > view.byteLength) return 0;
  const endianMark = view.getUint16(tiffStart, false);
  if (endianMark !== 0x4949 && endianMark !== 0x4d4d) return 0;
  const littleEndian = endianMark === 0x4949; // "II" = little, "MM" = big
  const magic = view.getUint16(tiffStart + 2, littleEndian);
  if (magic !== 42) return 0;

  let maxRelEnd = 8;
  const ifd0Rel = view.getUint32(tiffStart + 4, littleEndian);
  const ifd0Offset = tiffStart + ifd0Rel;

  if (ifd0Offset >= tiffStart && ifd0Offset + 2 <= view.byteLength) {
    const entryCount = view.getUint16(ifd0Offset, littleEndian);
    maxRelEnd = Math.max(maxRelEnd, ifd0Rel + 2 + entryCount * 12 + 4);
    let make = '';
    let model = '';
    let gpsIfdRel = null;

    for (let i = 0; i < entryCount; i += 1) {
      const entryPos = ifd0Offset + 2 + i * 12;
      if (entryPos + 12 > view.byteLength) break;

      const tag = view.getUint16(entryPos, littleEndian);
      const count = view.getUint32(entryPos + 4, littleEndian);
      const valueOrOffset = view.getUint32(entryPos + 8, littleEndian);

      if (tag === 0x010f) {
        const strPos = count <= 4 ? entryPos + 8 : tiffStart + valueOrOffset;
        if (strPos >= 0 && strPos < view.byteLength) {
          make = readAscii(view, strPos, Math.min(count, 128));
          if (count > 4) maxRelEnd = Math.max(maxRelEnd, valueOrOffset + Math.min(count, 128));
        }
      } else if (tag === 0x0110) {
        const strPos = count <= 4 ? entryPos + 8 : tiffStart + valueOrOffset;
        if (strPos >= 0 && strPos < view.byteLength) {
          model = readAscii(view, strPos, Math.min(count, 128));
          if (count > 4) maxRelEnd = Math.max(maxRelEnd, valueOrOffset + Math.min(count, 128));
        }
      } else if (tag === 0x8825) {
        gpsIfdRel = valueOrOffset;
      }
    }

    result.camera = [make, model].filter(Boolean).join(' ').trim();

    if (gpsIfdRel !== null) {
      const gpsOffset = tiffStart + gpsIfdRel;
      if (gpsOffset >= tiffStart && gpsOffset + 2 <= view.byteLength) {
        const gpsCount = view.getUint16(gpsOffset, littleEndian);
        maxRelEnd = Math.max(maxRelEnd, gpsIfdRel + 2 + gpsCount * 12 + 4);
        let latRef = 'N';
        let lngRef = 'E';
        let latVal = null;
        let lngVal = null;

        for (let j = 0; j < gpsCount; j += 1) {
          const gPos = gpsOffset + 2 + j * 12;
          if (gPos + 12 > view.byteLength) break;

          const gTag = view.getUint16(gPos, littleEndian);
          const gValOffset = view.getUint32(gPos + 8, littleEndian);

          if (gTag === 0x0001) {
            latRef = readAscii(view, gPos + 8, 2) || 'N';
          } else if (gTag === 0x0002 && tiffStart + gValOffset + 24 <= view.byteLength) {
            latVal = readDms(view, tiffStart + gValOffset, littleEndian);
            maxRelEnd = Math.max(maxRelEnd, gValOffset + 24);
          } else if (gTag === 0x0003) {
            lngRef = readAscii(view, gPos + 8, 2) || 'E';
          } else if (gTag === 0x0004 && tiffStart + gValOffset + 24 <= view.byteLength) {
            lngVal = readDms(view, tiffStart + gValOffset, littleEndian);
            maxRelEnd = Math.max(maxRelEnd, gValOffset + 24);
          }
        }

        if (
          Number.isFinite(latVal) &&
          Number.isFinite(lngVal) &&
          (latVal !== 0 || lngVal !== 0)
        ) {
          result.hasGps = true;
          result.latitude = Number((latRef === 'S' ? -latVal : latVal).toFixed(4));
          result.longitude = Number((lngRef === 'W' ? -lngVal : lngVal).toFixed(4));
        }
      }
    }
  }

  return maxRelEnd;
}

/**
 * Parses a raw JPEG ArrayBuffer to detect APP1 EXIF bytes, camera make/model,
 * and embedded GPS coordinates. Works 100% locally in the browser.
 */
export function inspectJpegExif(arrayBuffer) {
  const result = {
    isJpeg: false,
    hasExif: false,
    exifBytes: 0,
    hasGps: false,
    latitude: null,
    longitude: null,
    camera: '',
  };

  try {
    if (!arrayBuffer || arrayBuffer.byteLength < 4) return result;
    const view = new DataView(arrayBuffer);

    // JPEG Start Of Image (SOI) marker: 0xFFD8
    if (view.getUint16(0, false) !== 0xffd8) {
      return result;
    }
    result.isJpeg = true;

    let offset = 2;
    while (offset + 4 <= view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      // Skip any 0xFF fill padding bytes common in real camera JPEGs
      while (offset < view.byteLength && view.getUint8(offset) === 0xff) {
        offset += 1;
      }
      if (offset >= view.byteLength) break;
      const marker = view.getUint8(offset);
      offset += 1;

      // Stop at Start Of Scan (0xDA) or End Of Image (0xD9)
      if (marker === 0xda || marker === 0xd9) break;
      // Skip standalone markers without length
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }

      if (offset + 2 > view.byteLength) break;
      const segmentLength = view.getUint16(offset, false);
      if (segmentLength < 2 || offset + segmentLength > view.byteLength) break;

      // APP1 marker (0xE1) with "Exif\0\0" header
      if (marker === 0xe1 && segmentLength >= 14) {
        const header = readAscii(view, offset + 2, 6);
        if (header === 'Exif') {
          result.hasExif = true;
          result.exifBytes += segmentLength;
          parseTiffExif(view, offset + 8, result);
        }
      }

      offset += segmentLength;
    }
  } catch {
    // Never abort photo loading because of an unusual EXIF vendor block
  }

  return result;
}

/**
 * Scans an HEIC/HEIF ISO BMFF ArrayBuffer for Apple/Android embedded "Exif\0\0"
 * TIFF metadata so iPhone HEIC photos also show real detected GPS & EXIF bytes.
 */
export function inspectHeicExif(arrayBuffer) {
  const result = {
    isJpeg: false,
    isHeic: true,
    hasExif: false,
    exifBytes: 0,
    hasGps: false,
    latitude: null,
    longitude: null,
    camera: '',
  };

  try {
    if (!arrayBuffer || arrayBuffer.byteLength < 24) return result;
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);

    // Search for "Exif\0\0" followed by a valid TIFF header ("II*\0" or "MM\0*")
    const limit = bytes.length - 14;
    for (let i = 0; i < limit; i += 1) {
      if (
        bytes[i] === 0x45 &&
        bytes[i + 1] === 0x78 &&
        bytes[i + 2] === 0x69 &&
        bytes[i + 3] === 0x66 &&
        bytes[i + 4] === 0x00 &&
        bytes[i + 5] === 0x00
      ) {
        const tiffStart = i + 6;
        const parsedSpan = parseTiffExif(view, tiffStart, result);
        if (parsedSpan > 0) {
          result.hasExif = true;
          result.exifBytes = Math.max(parsedSpan + 6, result.exifBytes);
          if (result.hasGps) break;
        }
      }
    }
  } catch {
    // Never abort HEIC conversion due to unusual metadata boxes
  }

  return result;
}

/**
 * Checks ISO BMFF ("ftyp") header or filename to spot HEIC/HEIF photos,
 * which Chrome/Edge browsers cannot decode natively into HTML5 Canvas.
 */
function isHeicOrHeif(arrayBuffer, fileName = '', mimeType = '') {
  if (/\.hei[cf]$/i.test(fileName) || /image\/hei[cf]/i.test(mimeType)) {
    return true;
  }
  if (!arrayBuffer || arrayBuffer.byteLength < 12) return false;
  const view = new DataView(arrayBuffer);
  const ftyp = readAscii(view, 4, 4);
  if (ftyp !== 'ftyp') return false;
  const brand = readAscii(view, 8, 4).toLowerCase();
  return ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'heim', 'heis'].includes(brand);
}

/**
 * Decodes an image Blob/File reliably across desktop & low-end Android browsers:
 * 1) createImageBitmap (handles large phone JPEGs + EXIF orientation cleanly)
 * 2) Object URL -> HTMLImageElement
 * 3) FileReader Data URL -> HTMLImageElement
 */
async function decodeImageSource(fileOrBlob) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(fileOrBlob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      };
    } catch {
      // Fall through to HTMLImageElement decoders
    }
  }

  const loadHtmlImage = (src) =>
    new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () =>
        resolve({
          source: el,
          width: el.naturalWidth || el.width,
          height: el.naturalHeight || el.height,
        });
      el.onerror = () => reject(new Error('Image element decode failed'));
      el.src = src;
    });

  const objectUrl = URL.createObjectURL(fileOrBlob);
  try {
    const loaded = await loadHtmlImage(objectUrl);
    return { ...loaded, cleanup: () => URL.revokeObjectURL(objectUrl) };
  } catch {
    URL.revokeObjectURL(objectUrl);
  }

  // Final fallback: FileReader data URL (works when blob: URLs fail on certain WebViews)
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('FileReader failed'));
    reader.readAsDataURL(fileOrBlob);
  });
  const loaded = await loadHtmlImage(dataUrl);
  return { ...loaded, cleanup: () => {} };
}

/**
 * Strips all EXIF/GPS metadata by re-encoding the image through HTML5 Canvas
 * and re-verifies the resulting JPEG binary confirms 0 bytes of EXIF metadata.
 * Supports JPG, PNG, WebP, and iPhone HEIC/HEIF (via lazy-loaded client-side decoder).
 */
export async function stripPhotoMetadata(fileOrBlob) {
  const originalBuffer = await fileOrBlob.arrayBuffer();
  const isHeic = isHeicOrHeif(originalBuffer, fileOrBlob.name, fileOrBlob.type);
  const before = isHeic ? inspectHeicExif(originalBuffer) : inspectJpegExif(originalBuffer);

  let decoded;
  try {
    // Try native decode first (instant for JPG/PNG/WebP and Safari HEIC)
    decoded = await decodeImageSource(fileOrBlob);
  } catch (nativeErr) {
    if (!isHeic) throw nativeErr;

    // Lazy-load client-side HEIC decoder ONLY when an HEIC file needs it in Chrome/Edge
    const mod = await import('heic2any');
    const heic2any = mod.default || mod;
    const converted = await heic2any({
      blob: fileOrBlob,
      toType: 'image/jpeg',
      quality: 0.9,
    });
    const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
    decoded = await decodeImageSource(jpegBlob);
  }

  try {
    // Cap dimensions at 1200px to keep memory usage low on rural Android phones
    const maxDim = 1200;
    let width = decoded.width;
    let height = decoded.height;
    if (!width || !height) {
      throw new Error('Zero image dimensions');
    }
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FDF7F4';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(decoded.source, 0, 0, width, height);

    const strippedBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Canvas encode failed'))),
        'image/jpeg',
        0.9
      );
    });

    const strippedBuffer = await strippedBlob.arrayBuffer();
    const after = inspectJpegExif(strippedBuffer);
    const cleanDataUrl = canvas.toDataURL('image/jpeg', 0.9);

    return {
      before,
      after,
      cleanDataUrl,
      cleanBlob: strippedBlob,
      width,
      height,
    };
  } finally {
    decoded.cleanup?.();
  }
}

/**
 * Builds a genuine binary JPEG APP1 EXIF segment containing SYNTHETIC demo GPS
 * coordinates (21.9750 N, 96.0836 E — synthetic demo village marker, no real home)
 * so judges can test real binary GPS detection -> 0-byte stripping in 1 tap.
 */
export function buildSyntheticGpsApp1Segment() {
  // Big-endian ("MM") minimal valid TIFF + IFD0 (Make + GPSPointer) + GPS IFD
  const makeStr = 'Demo Android Phone\0';
  const makeBytes = Array.from(makeStr).map((ch) => ch.charCodeAt(0));
  const paddedMakeLen = makeBytes.length % 2 === 0 ? makeBytes.length : makeBytes.length + 1;

  // Offsets relative to TIFF start (byte 0 of TIFF):
  // 0..7: TIFF header ("MM", 42, ifd0Offset=8)
  // 8..37: IFD0 (count=2 -> 2 bytes + 2*12=24 bytes + nextIFD=4 bytes = 30 bytes -> ends at 38)
  // 38..38+paddedMakeLen: Make ASCII string
  // gpsIfdOffset: aligned right after Make string
  const ifd0Offset = 8;
  const makeOffset = 38;
  const gpsIfdOffset = makeOffset + paddedMakeLen;
  // GPS IFD: count=4 (2) + 4*12 (48) + nextIFD (4) = 54 bytes
  const latDataOffset = gpsIfdOffset + 54; // 3 rationals = 24 bytes
  const lngDataOffset = latDataOffset + 24; // 3 rationals = 24 bytes
  const tiffLen = lngDataOffset + 24;

  // APP1 segment: 0xFFE1 + 2-byte length + "Exif\0\0" (6) + TIFF bytes
  const payloadLen = 2 + 6 + tiffLen;
  const buf = new ArrayBuffer(2 + payloadLen);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // APP1 Marker & length
  view.setUint16(0, 0xffe1, false);
  view.setUint16(2, payloadLen, false);

  // "Exif\0\0"
  const exifHdr = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00];
  exifHdr.forEach((b, i) => view.setUint8(4 + i, b));

  const t = 10; // TIFF base offset inside segment buffer

  // TIFF Header: "MM" (Big Endian), 42, IFD0 offset = 8
  view.setUint16(t, 0x4d4d, false);
  view.setUint16(t + 2, 42, false);
  view.setUint32(t + 4, ifd0Offset, false);

  // IFD0: 2 entries (0x010F Make, 0x8825 GPSInfoIFDPointer)
  view.setUint16(t + ifd0Offset, 2, false);

  // Entry 1: Make (ASCII = 2)
  view.setUint16(t + ifd0Offset + 2, 0x010f, false);
  view.setUint16(t + ifd0Offset + 4, 2, false);
  view.setUint32(t + ifd0Offset + 6, makeBytes.length, false);
  view.setUint32(t + ifd0Offset + 10, makeOffset, false);

  // Entry 2: GPS IFD Pointer (LONG = 4)
  view.setUint16(t + ifd0Offset + 14, 0x8825, false);
  view.setUint16(t + ifd0Offset + 16, 4, false);
  view.setUint32(t + ifd0Offset + 18, 1, false);
  view.setUint32(t + ifd0Offset + 22, gpsIfdOffset, false);

  // Next IFD = 0
  view.setUint32(t + ifd0Offset + 26, 0, false);

  // Write Make ASCII string
  makeBytes.forEach((b, i) => {
    bytes[t + makeOffset + i] = b;
  });

  // GPS IFD: 4 entries (LatRef, Lat, LngRef, Lng)
  const g = t + gpsIfdOffset;
  view.setUint16(g, 4, false);

  // Tag 0x0001 GPSLatitudeRef = "N\0"
  view.setUint16(g + 2, 0x0001, false);
  view.setUint16(g + 4, 2, false);
  view.setUint32(g + 6, 2, false);
  view.setUint8(g + 10, 0x4e); // 'N'

  // Tag 0x0002 GPSLatitude (RATIONAL = 5, count = 3)
  view.setUint16(g + 14, 0x0002, false);
  view.setUint16(g + 16, 5, false);
  view.setUint32(g + 18, 3, false);
  view.setUint32(g + 22, latDataOffset, false);

  // Tag 0x0003 GPSLongitudeRef = "E\0"
  view.setUint16(g + 26, 0x0003, false);
  view.setUint16(g + 28, 2, false);
  view.setUint32(g + 30, 2, false);
  view.setUint8(g + 34, 0x45); // 'E'

  // Tag 0x0004 GPSLongitude (RATIONAL = 5, count = 3)
  view.setUint16(g + 38, 0x0004, false);
  view.setUint16(g + 40, 5, false);
  view.setUint32(g + 42, 3, false);
  view.setUint32(g + 46, lngDataOffset, false);

  // Next IFD = 0
  view.setUint32(g + 50, 0, false);

  // Synthetic Demo Coordinates: 21° 58' 30" N (21.9750° N), 96° 05' 01" E (96.0836° E)
  const writeDmsAt = (relOffset, d, m, s) => {
    const p = t + relOffset;
    view.setUint32(p, d, false);
    view.setUint32(p + 4, 1, false);
    view.setUint32(p + 8, m, false);
    view.setUint32(p + 12, 1, false);
    view.setUint32(p + 16, s, false);
    view.setUint32(p + 20, 1, false);
  };

  writeDmsAt(latDataOffset, 21, 58, 30);
  writeDmsAt(lngDataOffset, 96, 5, 1);

  return new Uint8Array(buf);
}

/**
 * Generates a real JPEG Blob with an injected synthetic binary GPS EXIF segment,
 * using the selected product's local photo (or a warm generated canvas fallback).
 */
export async function createSyntheticGpsDemoPhoto(sourceImageUrl = '/images/prod-peanut-jaggery-brittle.jpg') {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Warm cream background
  ctx.fillStyle = '#FDF7F4';
  ctx.fillRect(0, 0, 640, 640);

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = sourceImageUrl || '/images/prod-peanut-jaggery-brittle.jpg';
    });
    ctx.drawImage(img, 0, 0, 640, 640);
  } catch {
    // Fallback studio illustration if image unavailable
    const grad = ctx.createLinearGradient(0, 0, 640, 640);
    grad.addColorStop(0, '#FDF7F4');
    grad.addColorStop(1, '#F3DEC9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 640);
    ctx.fillStyle = '#62183A';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Lat-Kan AI Demo Photo', 320, 320);
  }

  const baseBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  const baseBytes = new Uint8Array(await baseBlob.arrayBuffer());
  const app1Bytes = buildSyntheticGpsApp1Segment();

  // Inject binary APP1 GPS segment immediately after JPEG SOI (0xFFD8)
  const combined = new Uint8Array(2 + app1Bytes.length + (baseBytes.length - 2));
  combined.set(baseBytes.slice(0, 2), 0);
  combined.set(app1Bytes, 2);
  combined.set(baseBytes.slice(2), 2 + app1Bytes.length);

  return new Blob([combined], { type: 'image/jpeg' });
}

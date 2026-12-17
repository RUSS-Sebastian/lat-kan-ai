/**
 * Client-Side HTML5 Canvas Selling Picture PNG Generator.
 *
 * Renders a dignified 1080x1350 (4:5 mobile Facebook/Viber friendly) product
 * selling card in the locked Burmese Plum palette using the EXIF-stripped photo
 * and an embedded scannable Stateless Order QR — 100% offline-safe.
 */

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for poster'));
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.length > 0 ? lines : [String(text || '')];
}

export async function renderSellingPosterPng({
  photoDataUrl,
  qrDataUrl,
  productName,
  unitGuide,
  priceMmk,
  pickupWindow,
  sellerName = '',
  showPhonePublicly = false,
  contactPhone = '',
  lang = 'my',
}) {
  const isMy = lang === 'my';
  const W = 1080;
  const H = 1350;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const fontStack = '"Noto Sans Myanmar", "Padauk", system-ui, -apple-system, sans-serif';

  // 1. Blush Cream background (#FFFDF5)
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, H);

  // Subtle top gold/plum ribbon
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#7A2E4A');
  topGrad.addColorStop(0.5, '#D76B7F');
  topGrad.addColorStop(1, '#7A2E4A');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 14);

  // 2. Outer dignified card container
  ctx.save();
  drawRoundedRect(ctx, 44, 46, W - 88, H - 92, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(122, 46, 74, 0.12)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#F3D6DD';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 44, 46, W - 88, H - 92, 42);
  ctx.stroke();

  // 3. Royal Burmese Plum Header Band
  ctx.save();
  drawRoundedRect(ctx, 44, 46, W - 88, 128, 42);
  ctx.clip();
  const hdrGrad = ctx.createLinearGradient(44, 46, W - 44, 174);
  hdrGrad.addColorStop(0, '#7A2E4A');
  hdrGrad.addColorStop(1, '#61223A');
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(44, 46, W - 88, 128);
  ctx.restore();

  // Square off bottom edge of header band cleanly
  ctx.fillStyle = '#571533';
  ctx.fillRect(44, 140, W - 88, 34);

  ctx.fillStyle = '#FFFDF5';
  ctx.font = `700 34px ${fontStack}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    sellerName.trim()
      ? sellerName.trim()
      : isMy
        ? 'အိမ်လုပ် ရွာထွက်လက်ရာ'
        : 'Fresh Homemade Local Goods',
    86,
    118
  );

  ctx.fillStyle = '#E7B14A';
  ctx.font = `600 24px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI', W - 86, 118);

  // 4. Clean EXIF-Stripped Product Photo (cover-cropped into rounded frame)
  const photoX = 86;
  const photoY = 208;
  const photoW = W - 172;
  const photoH = 620;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.clip();

  if (photoDataUrl) {
    try {
      const photoImg = await loadImage(photoDataUrl);
      const scale = Math.max(photoW / photoImg.width, photoH / photoImg.height);
      const drawW = photoImg.width * scale;
      const drawH = photoImg.height * scale;
      const dx = photoX + (photoW - drawW) / 2;
      const dy = photoY + (photoH - drawH) / 2;
      ctx.drawImage(photoImg, dx, dy, drawW, drawH);
    } catch {
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
  } else {
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(photoX, photoY, photoW, photoH);
  }
  ctx.restore();

  // Photo border
  ctx.strokeStyle = '#F3D6DD';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.stroke();

  // Floating Sunlit Golden Amber Price Pill over bottom-left of photo
  const priceText = `${Number(priceMmk || 3000).toLocaleString()} ${isMy ? 'ကျပ်' : 'MMK'}`;
  ctx.font = `800 44px ${fontStack}`;
  const priceMetrics = ctx.measureText(priceText);
  const pillW = Math.min(photoW - 48, priceMetrics.width + 76);
  const pillH = 84;
  const pillX = photoX + 26;
  const pillY = photoY + photoH - pillH - 24;

  ctx.save();
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 24);
  ctx.fillStyle = '#D76B7F';
  ctx.shadowColor = 'rgba(59, 26, 38, 0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.fillText(priceText, pillX + 36, pillY + 57);

  // 5. Bottom Details Left Column + Large Sharp Scannable Order QR Right Column
  const detailsTop = 876;
  const leftMaxW = 530;

  ctx.fillStyle = '#3B1A26';
  ctx.font = `800 42px ${fontStack}`;
  ctx.textAlign = 'left';
  const titleLines = wrapText(ctx, productName, leftMaxW, 2);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, 86, detailsTop + idx * 54);
  });

  const afterTitleY = detailsTop + titleLines.length * 54 + 16;

  // Portion / Unit Guide
  if (unitGuide) {
    ctx.fillStyle = '#6F4E5A';
    ctx.font = `600 26px ${fontStack}`;
    ctx.fillText(unitGuide, 86, afterTitleY);
  }

  // Care-Time Pickup Window Pill
  const pickupY = afterTitleY + 38;
  const pickupLabel = `${isMy ? 'ယူနိုင်ချိန်' : 'Pickup'} • ${pickupWindow}`;
  ctx.font = `700 24px ${fontStack}`;
  const pickupW = Math.min(leftMaxW, ctx.measureText(pickupLabel).width + 44);

  drawRoundedRect(ctx, 86, pickupY, pickupW, 54, 18);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#7A2E4A';
  ctx.fillText(pickupLabel, 108, pickupY + 35);

  // Optional Public Phone (OFF by default for safety)
  if (showPhonePublicly && contactPhone.trim()) {
    ctx.fillStyle = '#3B1A26';
    ctx.font = `700 25px ${fontStack}`;
    ctx.fillText(`Tel: ${contactPhone.trim()}`, 86, pickupY + 98);
  }

  // Subtle Privacy-Checked Footer Mark
  ctx.fillStyle = '#7B5B67';
  ctx.font = `500 22px ${fontStack}`;
  ctx.fillText(
    isMy ? 'နေရပ်တည်နေရာ စစ်ဆေးဖျက်ပြီး' : 'Location metadata stripped (0 bytes EXIF)',
    86,
    H - 88
  );

  // 6. Large, High-Contrast Pure Black-on-White Scannable Order QR (Bottom-Right)
  const qrBoxW = 356;
  const qrBoxH = 408;
  const qrBoxX = W - 82 - qrBoxW;
  const qrBoxY = 852;

  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#7A2E4A';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (qrDataUrl) {
    try {
      const qrImg = await loadImage(qrDataUrl);
      // Disable image smoothing so QR modules stay razor-sharp with zero blur
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrImg, qrBoxX + 14, qrBoxY + 14, qrBoxW - 28, qrBoxW - 28);
      ctx.restore();
    } catch {
      // Skip if QR fails
    }
  }

  ctx.fillStyle = '#7A2E4A';
  ctx.font = `700 23px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isMy ? 'စကင်ဖတ်ပြီး အမြန်မှာမယ်' : 'Scan to Quick-Order',
    qrBoxX + qrBoxW / 2,
    qrBoxY + qrBoxW + 24
  );

  return canvas.toDataURL('image/png');
}

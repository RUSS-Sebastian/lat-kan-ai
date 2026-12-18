/**
 * Client-Side HTML5 Canvas Selling Picture PNG Generator — Design #2: Full-Bleed Story Horizon.
 *
 * Renders a 1080x1350 (4:5 mobile Facebook/Viber-optimized) boutique selling card
 * using the locked Lat-Kan AI Burmese brand palette:
 *  - Edge-to-edge EXIF-stripped product photo across the top 64%
 *  - Frosted ivory seller pill (top-left) + Rose Blush price badge (top-right)
 *  - Sweeping curved ivory paper horizon trimmed with a thin Sunflower Gold line
 *  - Crisp Deep Plum Burmese/English typography + pickup pill (bottom-left)
 *  - Large, razor-sharp pure black-on-white Order QR card (bottom-right)
 *
 * 100% offline-safe — runs entirely in the user's browser with zero uploads.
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

function fitSingleLine(ctx, text, maxWidth) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  const units =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean), (s) => s.segment)
      : Array.from(clean);
  let out = '';
  for (const unit of units) {
    if (ctx.measureText(`${out}${unit}…`).width > maxWidth) break;
    out += unit;
  }
  return out ? `${out}…` : clean;
}

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const clean = String(text || '').trim();
  if (!clean) return [''];
  if (ctx.measureText(clean).width <= maxWidth) return [clean];

  const words = clean.split(/\s+/);
  // If Burmese/custom text has multiple words, wrap by word first
  if (words.length > 1) {
    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else if (!current) {
        lines.push(fitSingleLine(ctx, word, maxWidth));
        if (lines.length === maxLines) return lines;
      } else {
        lines.push(current);
        current = word;
        if (lines.length === maxLines - 1) {
          const rest = words.slice(i).join(' ');
          lines.push(fitSingleLine(ctx, rest, maxWidth));
          return lines;
        }
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(fitSingleLine(ctx, current, maxWidth));
    }
    return lines.length > 0 ? lines : [fitSingleLine(ctx, clean, maxWidth)];
  }

  // Single space-free Burmese token: split safely on grapheme clusters
  const units =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean), (s) => s.segment)
      : Array.from(clean);
  const lines = [];
  let current = '';
  for (let i = 0; i < units.length; i += 1) {
    const candidate = current + units[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        lines.push(fitSingleLine(ctx, units.slice(i).join(''), maxWidth));
        return lines;
      }
      current = units[i];
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.length > 0 ? lines : [fitSingleLine(ctx, clean, maxWidth)];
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

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors offline
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const fontStack = '"Noto Sans Myanmar", "Padauk", system-ui, -apple-system, sans-serif';

  // 1. Warm Ivory Paper Canvas (#FFFDF5)
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, H);

  // Curved horizon geometry: gentle downward smile so the dish sits center-stage
  const edgeY = 804;
  const curveCtrlY = 900; // Actual curve nadir at center x=540 is ~852px
  const goldOffset = 14;

  // 2. Full-Bleed Top Product Photo clipped cleanly to the curved horizon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, edgeY);
  ctx.quadraticCurveTo(W / 2, curveCtrlY, 0, edgeY);
  ctx.closePath();
  ctx.clip();

  const photoAreaH = curveCtrlY;
  if (photoDataUrl) {
    try {
      const photoImg = await loadImage(photoDataUrl);
      const scale = Math.max(W / photoImg.width, photoAreaH / photoImg.height);
      const drawW = photoImg.width * scale;
      const drawH = photoImg.height * scale;
      const dx = (W - drawW) / 2;
      const dy = (photoAreaH - drawH) / 2;
      ctx.drawImage(photoImg, dx, dy, drawW, drawH);
    } catch {
      const fallbackGrad = ctx.createLinearGradient(0, 0, W, photoAreaH);
      fallbackGrad.addColorStop(0, '#F3D6DD');
      fallbackGrad.addColorStop(1, '#FFF3DF');
      ctx.fillStyle = fallbackGrad;
      ctx.fillRect(0, 0, W, photoAreaH);
    }
  } else {
    const fallbackGrad = ctx.createLinearGradient(0, 0, W, photoAreaH);
    fallbackGrad.addColorStop(0, '#F3D6DD');
    fallbackGrad.addColorStop(1, '#FFF3DF');
    ctx.fillStyle = fallbackGrad;
    ctx.fillRect(0, 0, W, photoAreaH);
  }

  // Subtle top vignette so floating pills stay high-contrast on bright photos
  const topVignette = ctx.createLinearGradient(0, 0, 0, 200);
  topVignette.addColorStop(0, 'rgba(59, 26, 38, 0.28)');
  topVignette.addColorStop(1, 'rgba(59, 26, 38, 0)');
  ctx.fillStyle = topVignette;
  ctx.fillRect(0, 0, W, 200);
  ctx.restore();

  // 3. Delicate Sunflower Gold Curved Accent Line beneath the ivory lip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, edgeY + goldOffset);
  ctx.quadraticCurveTo(W / 2, curveCtrlY + goldOffset, W, edgeY + goldOffset);
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // 4. Top-Right Bold Rose Blush Price Badge (measured first to prevent overlap)
  const priceText = `${Number(priceMmk || 3000).toLocaleString()} ${isMy ? 'ကျပ်' : 'MMK'}`;
  ctx.font = `800 38px ${fontStack}`;
  const priceTextW = ctx.measureText(priceText).width;
  const pricePillH = 74;
  const pricePillW = Math.min(430, Math.max(210, priceTextW + 68));
  const pricePillX = W - 44 - pricePillW;
  const pricePillY = 44;

  ctx.save();
  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, pricePillH / 2);
  const priceGrad = ctx.createLinearGradient(pricePillX, pricePillY, pricePillX, pricePillY + pricePillH);
  priceGrad.addColorStop(0, '#DE7488');
  priceGrad.addColorStop(1, '#CF5E74');
  ctx.fillStyle = priceGrad;
  ctx.shadowColor = 'rgba(59, 26, 38, 0.28)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    fitSingleLine(ctx, priceText, pricePillW - 40),
    pricePillX + pricePillW / 2,
    pricePillY + 50
  );

  // 5. Top-Left Frosted Ivory Seller Pill
  const rawSellerBadge = sellerName.trim()
    ? `${sellerName.trim()} • ${isMy ? 'အိမ်လုပ်' : 'Handmade'}`
    : isMy
      ? 'အိမ်လုပ် ရွာထွက်လက်ရာ'
      : 'Fresh Homemade';
  const maxSellerPillW = Math.max(240, pricePillX - 44 - 24);
  ctx.font = `700 27px ${fontStack}`;
  const sellerLabel = fitSingleLine(ctx, rawSellerBadge, maxSellerPillW - 56);
  const sellerPillW = Math.min(maxSellerPillW, ctx.measureText(sellerLabel).width + 58);
  const sellerPillH = 68;
  const sellerPillX = 44;
  const sellerPillY = 47;

  ctx.save();
  drawRoundedRect(ctx, sellerPillX, sellerPillY, sellerPillW, sellerPillH, sellerPillH / 2);
  ctx.fillStyle = 'rgba(255, 253, 245, 0.90)';
  ctx.shadowColor = 'rgba(59, 26, 38, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, sellerPillX, sellerPillY, sellerPillW, sellerPillH, sellerPillH / 2);
  ctx.stroke();

  ctx.fillStyle = '#521A2F';
  ctx.font = `700 27px ${fontStack}`;
  ctx.textAlign = 'left';
  ctx.fillText(sellerLabel, sellerPillX + 29, sellerPillY + 44);

  // 6. Bottom-Right High-Contrast Pure Black-on-White Scannable Order QR Card
  const qrCardW = 352;
  const qrCardH = 404;
  const qrCardX = W - 60 - qrCardW;
  const qrCardY = 902;

  ctx.save();
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardW, qrCardH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(82, 26, 47, 0.08)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#521A2F';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardW, qrCardH, 28);
  ctx.stroke();

  if (qrDataUrl) {
    try {
      const qrImg = await loadImage(qrDataUrl);
      // Disable image smoothing so QR modules stay razor-sharp with zero blur
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrImg, qrCardX + 16, qrCardY + 14, qrCardW - 32, qrCardW - 32);
      ctx.restore();
    } catch {
      // Skip if QR fails
    }
  }

  ctx.fillStyle = '#521A2F';
  ctx.font = `700 23px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isMy ? 'စကင်ဖတ်ပြီး အမြန်မှာမယ်' : 'Scan to Order',
    qrCardX + qrCardW / 2,
    qrCardY + qrCardW + 24
  );

  // 7. Bottom-Left Editorial Details Column
  const leftX = 62;
  const leftMaxW = qrCardX - leftX - 42; // Safe breathing room before QR card

  // Bold Deep Plum Product Title (1–2 lines)
  ctx.fillStyle = '#521A2F';
  ctx.font = `800 46px ${fontStack}`;
  ctx.textAlign = 'left';
  const titleLines = wrapText(ctx, productName, leftMaxW, 2);
  const titleStartY = 966;
  const titleLineH = 62;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, leftX, titleStartY + idx * titleLineH);
  });

  let cursorY = titleStartY + (titleLines.length - 1) * titleLineH + 48;

  // Portion / Unit Guide
  if (unitGuide) {
    ctx.fillStyle = '#7B5B67';
    ctx.font = `600 27px ${fontStack}`;
    ctx.fillText(fitSingleLine(ctx, unitGuide, leftMaxW), leftX, cursorY);
    cursorY += 34;
  } else {
    cursorY += 10;
  }

  // Warm Cream Pickup / Handover Pill
  const cleanPickup =
    pickupWindow || (isMy ? 'ချိန်းပြီး ယူလို့ရတယ်' : 'Arrange when ordering');
  ctx.font = `700 25px ${fontStack}`;
  const fittedPickup = fitSingleLine(ctx, cleanPickup, leftMaxW - 48);
  const pickupPillW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 52);
  const pickupPillH = 58;

  drawRoundedRect(ctx, leftX, cursorY, pickupPillW, pickupPillH, pickupPillH / 2);
  ctx.fillStyle = '#FBF0DA';
  ctx.fill();
  ctx.strokeStyle = 'rgba(231, 177, 74, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#521A2F';
  ctx.fillText(fittedPickup, leftX + 26, cursorY + 38);

  // Optional Public Phone (OFF by default for safety)
  if (showPhonePublicly && contactPhone.trim()) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `700 24px ${fontStack}`;
    ctx.fillText(`Tel: ${contactPhone.trim()}`, leftX, cursorY + 96);
  }

  // Quiet Brand + Privacy-Safe Micro-Footer (aligned with QR card bottom)
  ctx.fillStyle = '#9A7A86';
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillText(
    isMy ? 'လက်ကမ်း AI • အိမ်တည်နေရာ ဖျက်ပြီး' : 'Lat-Kan AI • Location metadata stripped',
    leftX,
    qrCardY + qrCardH - 10
  );

  return canvas.toDataURL('image/png');
}

/**
 * Client-Side HTML5 Canvas Selling Picture PNG Generator — 5 Authentic Myanmar Card Templates.
 *
 * All 5 templates render at 1080x1350 (4:5 mobile Facebook/Viber-optimized) in the locked
 * Lat-Kan AI Burmese brand palette using the EXIF-stripped photo and a razor-sharp,
 * pure black-on-white Stateless Order QR (imageSmoothingEnabled = false).
 *
 * 100% offline-safe — runs locally in the user's browser with zero uploads.
 */

export const POSTER_TEMPLATES = [
  {
    id: 'horizon',
    labelMy: 'မဂ္ဂဇင်း',
    labelEn: 'Horizon',
    swatchPrimary: '#D76B7F',
    swatchSecondary: '#FFFDF5',
  },
  {
    id: 'arch',
    labelMy: 'မြန်မာမုခ်',
    labelEn: 'Arch',
    swatchPrimary: '#E7B14A',
    swatchSecondary: '#FFFDF5',
  },
  {
    id: 'royal',
    labelMy: 'မရမ်းရွှေ',
    labelEn: 'Royal',
    swatchPrimary: '#6B243E',
    swatchSecondary: '#E7B14A',
  },
  {
    id: 'ticket',
    labelMy: 'လက်မှတ်',
    labelEn: 'Ticket',
    swatchPrimary: '#F6E5EA',
    swatchSecondary: '#7A2E4A',
  },
  {
    id: 'boutique',
    labelMy: 'ခေတ်မီ',
    labelEn: 'Boutique',
    swatchPrimary: '#7A2E4A',
    swatchSecondary: '#E7B14A',
  },
];

const FONT_STACK = '"Noto Sans Myanmar", "Padauk", system-ui, -apple-system, sans-serif';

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
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean),
          (s) => s.segment
        )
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
          lines.push(fitSingleLine(ctx, words.slice(i).join(' '), maxWidth));
          return lines;
        }
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(fitSingleLine(ctx, current, maxWidth));
    }
    return lines.length > 0 ? lines : [fitSingleLine(ctx, clean, maxWidth)];
  }

  // Space-free Burmese text: wrap cleanly on grapheme clusters
  const units =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(clean),
          (s) => s.segment
        )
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

function drawCoverPhoto(ctx, photoImg, x, y, w, h) {
  if (photoImg) {
    const scale = Math.max(w / photoImg.width, h / photoImg.height);
    const drawW = photoImg.width * scale;
    const drawH = photoImg.height * scale;
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(photoImg, dx, dy, drawW, drawH);
  } else {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#F3D6DD');
    grad.addColorStop(1, '#FFF3DF');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }
}

/**
 * Shared high-contrast pure black-on-white scannable Order QR card.
 * Disables image smoothing so QR modules remain razor-sharp after social compression.
 */
function drawQrCard(
  ctx,
  qrImg,
  { x, y, w = 344, h = 396, borderColor = '#521A2F', borderWidth = 3, labelColor = '#521A2F', isMy = true, shadow = true }
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 26);
  ctx.fillStyle = '#FFFFFF';
  if (shadow) {
    ctx.shadowColor = 'rgba(82, 26, 47, 0.10)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
  }
  ctx.fill();
  ctx.restore();

  if (borderColor && borderWidth > 0) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    drawRoundedRect(ctx, x, y, w, h, 26);
    ctx.stroke();
  }

  if (qrImg) {
    const pad = 16;
    const qrSize = w - pad * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrImg, x + pad, y + 14, qrSize, qrSize);
    ctx.restore();
  }

  ctx.fillStyle = labelColor;
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isMy ? 'စကင်ဖတ်ပြီး အမြန်မှာမယ်' : 'Scan to Order',
    x + w / 2,
    y + w + 24
  );
}

/**
 * Delicate vector Burmese floral flourish for Arch & Silk Frame corners.
 */
function drawCornerFlourish(ctx, x, y, flipX = 1, flipY = 1, color = '#D9A744') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer botanical scroll
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(22, 0, 34, 10, 44, 24);
  ctx.bezierCurveTo(30, 26, 18, 20, 12, 10);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(0, 22, 10, 34, 24, 44);
  ctx.bezierCurveTo(26, 30, 20, 18, 10, 12);
  ctx.stroke();

  // Inner petal & curl
  ctx.beginPath();
  ctx.moveTo(6, 6);
  ctx.quadraticCurveTo(34, 4, 58, 0);
  ctx.moveTo(6, 6);
  ctx.quadraticCurveTo(4, 34, 0, 58);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(8, 8, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Geometric Bagan-inspired corner keywork for Royal Burmese Plum & Gold.
 */
function drawRoyalCorner(ctx, x, y, flipX = 1, flipY = 1, color = '#E7B14A') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, 0);
  ctx.lineTo(34, 0);
  ctx.moveTo(12, 46);
  ctx.lineTo(12, 12);
  ctx.lineTo(46, 12);
  ctx.moveTo(0, 22);
  ctx.lineTo(22, 22);
  ctx.lineTo(22, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Subtle hand-drawn Burmese jasmine (စံပယ်) botanical divider for Modern Boutique card.
 */
function drawJasmineDivider(ctx, cx, cy, halfWidth = 380) {
  ctx.save();
  // Thin gold hairline flanking the blossom
  ctx.strokeStyle = 'rgba(231, 177, 74, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, cy);
  ctx.lineTo(cx - 108, cy);
  ctx.moveTo(cx + 108, cy);
  ctx.lineTo(cx + halfWidth, cy);
  ctx.stroke();

  // Delicate leaves on left & right
  const drawLeaf = (dir) => {
    ctx.save();
    ctx.translate(cx + dir * 32, cy);
    ctx.scale(dir, 1);
    ctx.strokeStyle = '#9D6277';
    ctx.fillStyle = '#FBF0DA';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(28, -22, 62, -6);
    ctx.quadraticCurveTo(32, 12, 0, 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.quadraticCurveTo(32, 24, 54, 16);
    ctx.quadraticCurveTo(32, 2, 10, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawLeaf(-1);
  drawLeaf(1);

  // 5-petal jasmine blossom in center
  ctx.translate(cx, cy);
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-11, -12, -10, -28, 0, -32);
    ctx.bezierCurveTo(10, -28, 11, -12, 0, 0);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.strokeStyle = '#7A2E4A';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#E7B14A';
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// TEMPLATE 1 (DEFAULT): FULL-BLEED STORY HORIZON (Design #2)
// ============================================================================
function renderHorizon(ctx, W, H, data) {
  const { photoImg, qrImg, productName, unitGuide, priceText, pickupText, sellerName, showPhonePublicly, contactPhone, isMy } = data;

  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, H);

  const edgeY = 804;
  const curveCtrlY = 900;
  const goldOffset = 14;

  // Full-bleed curved photo
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, edgeY);
  ctx.quadraticCurveTo(W / 2, curveCtrlY, 0, edgeY);
  ctx.closePath();
  ctx.clip();
  drawCoverPhoto(ctx, photoImg, 0, 0, W, curveCtrlY);

  const topVignette = ctx.createLinearGradient(0, 0, 0, 200);
  topVignette.addColorStop(0, 'rgba(59, 26, 38, 0.28)');
  topVignette.addColorStop(1, 'rgba(59, 26, 38, 0)');
  ctx.fillStyle = topVignette;
  ctx.fillRect(0, 0, W, 200);
  ctx.restore();

  // Sunflower Gold curved accent line
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, edgeY + goldOffset);
  ctx.quadraticCurveTo(W / 2, curveCtrlY + goldOffset, W, edgeY + goldOffset);
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Top-right Rose Blush price pill
  ctx.font = `800 38px ${FONT_STACK}`;
  const pricePillH = 74;
  const pricePillW = Math.min(430, Math.max(210, ctx.measureText(priceText).width + 68));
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
  ctx.font = `800 38px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(fitSingleLine(ctx, priceText, pricePillW - 40), pricePillX + pricePillW / 2, pricePillY + 50);

  // Top-left frosted ivory seller pill
  const rawSeller = sellerName
    ? `${sellerName} • ${isMy ? 'အိမ်လုပ်' : 'Handmade'}`
    : isMy
      ? 'အိမ်လုပ် ရွာထွက်လက်ရာ'
      : 'Fresh Homemade';
  const maxSellerW = Math.max(240, pricePillX - 44 - 24);
  ctx.font = `700 27px ${FONT_STACK}`;
  const sellerLabel = fitSingleLine(ctx, rawSeller, maxSellerW - 56);
  const sellerPillW = Math.min(maxSellerW, ctx.measureText(sellerLabel).width + 58);
  const sellerPillH = 68;

  ctx.save();
  drawRoundedRect(ctx, 44, 47, sellerPillW, sellerPillH, sellerPillH / 2);
  ctx.fillStyle = 'rgba(255, 253, 245, 0.90)';
  ctx.shadowColor = 'rgba(59, 26, 38, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 44, 47, sellerPillW, sellerPillH, sellerPillH / 2);
  ctx.stroke();

  ctx.fillStyle = '#521A2F';
  ctx.textAlign = 'left';
  ctx.fillText(sellerLabel, 73, 91);

  // Bottom-right Order QR card
  const qrCardW = 352;
  const qrCardH = 404;
  const qrCardX = W - 60 - qrCardW;
  const qrCardY = 902;
  drawQrCard(ctx, qrImg, { x: qrCardX, y: qrCardY, w: qrCardW, h: qrCardH, isMy });

  // Bottom-left details
  const leftX = 62;
  const leftMaxW = qrCardX - leftX - 42;
  ctx.fillStyle = '#521A2F';
  ctx.font = `800 46px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  const titleLines = wrapText(ctx, productName, leftMaxW, 2);
  titleLines.forEach((line, idx) => ctx.fillText(line, leftX, 966 + idx * 62));

  let cursorY = 966 + (titleLines.length - 1) * 62 + 48;
  if (unitGuide) {
    ctx.fillStyle = '#7B5B67';
    ctx.font = `600 27px ${FONT_STACK}`;
    ctx.fillText(fitSingleLine(ctx, unitGuide, leftMaxW), leftX, cursorY);
    cursorY += 34;
  } else {
    cursorY += 10;
  }

  ctx.font = `700 25px ${FONT_STACK}`;
  const fittedPickup = fitSingleLine(ctx, pickupText, leftMaxW - 48);
  const pickupW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 52);
  drawRoundedRect(ctx, leftX, cursorY, pickupW, 58, 29);
  ctx.fillStyle = '#FBF0DA';
  ctx.fill();
  ctx.strokeStyle = 'rgba(231, 177, 74, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#521A2F';
  ctx.fillText(fittedPickup, leftX + 26, cursorY + 38);

  if (showPhonePublicly && contactPhone) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `700 24px ${FONT_STACK}`;
    ctx.fillText(`Tel: ${contactPhone}`, leftX, cursorY + 96);
  }

  ctx.fillStyle = '#9A7A86';
  ctx.font = `600 21px ${FONT_STACK}`;
  ctx.fillText(
    isMy ? 'လက်ကမ်း AI • အိမ်တည်နေရာ ဖျက်ပြီး' : 'Lat-Kan AI • Location metadata stripped',
    leftX,
    qrCardY + qrCardH - 10
  );
}

// ============================================================================
// TEMPLATE 2: BURMESE ARCH & SILK FRAME (Design #1)
// ============================================================================
function renderArch(ctx, W, H, data) {
  const { photoImg, qrImg, productName, unitGuide, priceMmk, pickupText, sellerName, showPhonePublicly, contactPhone, isMy } = data;

  // Warm ivory paper background
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, H);

  // Double hairline Sunflower Gold border
  ctx.strokeStyle = '#DFB14F';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.lineWidth = 1.8;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // 4 Burmese botanical corner flourishes
  drawCornerFlourish(ctx, 42, 42, 1, 1);
  drawCornerFlourish(ctx, W - 42, 42, -1, 1);
  drawCornerFlourish(ctx, 42, H - 42, 1, -1);
  drawCornerFlourish(ctx, W - 42, H - 42, -1, -1);

  // Centered dignified top header
  const topTitle = sellerName
    ? `${sellerName}  •  ${isMy ? 'လက်ကမ်း AI' : 'LAT-KAN AI'}`
    : isMy
      ? 'အိမ်လုပ်လက်ရာ  •  လက်ကမ်း AI'
      : 'HOMEMADE  •  LAT-KAN AI';
  ctx.fillStyle = '#6B243E';
  ctx.font = `800 34px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(fitSingleLine(ctx, topTitle, W - 220), W / 2, 140);

  // Pointed Burmese ogee arch path
  const archX = 200;
  const archW = W - 400; // 680px wide
  const archTopY = 194;
  const archSpringY = 398;
  const archBottomY = 852;

  const traceBurmeseArch = (pad = 0) => {
    const x1 = archX - pad;
    const x2 = archX + archW + pad;
    const cx = W / 2;
    const ty = archTopY - pad;
    const sy = archSpringY;
    const by = archBottomY + pad;

    ctx.beginPath();
    ctx.moveTo(x1, by);
    ctx.lineTo(x1, sy);
    ctx.bezierCurveTo(x1, sy - 110, cx - 105, ty + 62, cx, ty);
    ctx.bezierCurveTo(cx + 105, ty + 62, x2, sy - 110, x2, sy);
    ctx.lineTo(x2, by);
    ctx.closePath();
  };

  // Arch-clipped photo
  ctx.save();
  traceBurmeseArch(0);
  ctx.clip();
  drawCoverPhoto(ctx, photoImg, archX, archTopY, archW, archBottomY - archTopY);
  ctx.restore();

  // Crisp gold arch frame + soft outer hairline
  ctx.save();
  traceBurmeseArch(0);
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 6;
  ctx.stroke();

  traceBurmeseArch(12);
  ctx.strokeStyle = 'rgba(231, 177, 74, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Overlapping Circular Sunflower Gold & Plum Price Seal (bottom-right of arch)
  const sealR = 104;
  const sealX = archX + archW - 22;
  const sealY = archBottomY - 96;

  ctx.save();
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
  ctx.fillStyle = '#E7B14A';
  ctx.shadowColor = 'rgba(82, 26, 47, 0.24)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR - 10, 0, Math.PI * 2);
  ctx.strokeStyle = '#6B243E';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#521A2F';
  ctx.textAlign = 'center';
  ctx.font = `800 38px ${FONT_STACK}`;
  ctx.fillText(Number(priceMmk || 3000).toLocaleString(), sealX, sealY - 2);
  ctx.font = `700 28px ${FONT_STACK}`;
  ctx.fillText(isMy ? 'ကျပ်' : 'MMK', sealX, sealY + 38);

  // Bottom-right QR card
  const qrCardW = 316;
  const qrCardH = 364;
  const qrCardX = W - 92 - qrCardW;
  const qrCardY = 910;
  drawQrCard(ctx, qrImg, {
    x: qrCardX,
    y: qrCardY,
    w: qrCardW,
    h: qrCardH,
    borderColor: '#6B243E',
    labelColor: '#6B243E',
    isMy,
    shadow: false,
  });

  // Bottom-left typography
  const leftX = 96;
  const leftMaxW = qrCardX - leftX - 36;
  ctx.fillStyle = '#521A2F';
  ctx.font = `800 42px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  const titleLines = wrapText(ctx, productName, leftMaxW, 2);
  titleLines.forEach((line, idx) => ctx.fillText(line, leftX, 968 + idx * 56));

  let cursorY = 968 + (titleLines.length - 1) * 56 + 44;
  if (unitGuide) {
    ctx.fillStyle = '#7B5B67';
    ctx.font = `600 26px ${FONT_STACK}`;
    ctx.fillText(fitSingleLine(ctx, unitGuide, leftMaxW), leftX, cursorY);
    cursorY += 34;
  } else {
    cursorY += 10;
  }

  ctx.font = `700 24px ${FONT_STACK}`;
  const fittedPickup = fitSingleLine(ctx, pickupText, leftMaxW - 44);
  const pickupW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 46);
  drawRoundedRect(ctx, leftX, cursorY, pickupW, 54, 27);
  ctx.fillStyle = '#FBF0DA';
  ctx.fill();
  ctx.fillStyle = '#6B243E';
  ctx.fillText(fittedPickup, leftX + 23, cursorY + 36);

  if (showPhonePublicly && contactPhone) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `700 23px ${FONT_STACK}`;
    ctx.fillText(`Tel: ${contactPhone}`, leftX, cursorY + 88);
  }

  ctx.fillStyle = '#9A7A86';
  ctx.font = `600 20px ${FONT_STACK}`;
  ctx.fillText(
    isMy ? 'အိမ်တည်နေရာ ဖျက်ပြီး လုံခြုံ' : 'Location metadata stripped',
    leftX,
    qrCardY + qrCardH - 8
  );
}

// ============================================================================
// TEMPLATE 3: ROYAL BURMESE PLUM & GOLD (Design #3)
// ============================================================================
function renderRoyal(ctx, W, H, data) {
  const { photoImg, qrImg, productName, unitGuide, priceText, pickupText, sellerName, showPhonePublicly, contactPhone, isMy } = data;

  // Deep Bagan-lacquerware Burmese plum gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#6B243E');
  bgGrad.addColorStop(0.55, '#591B32');
  bgGrad.addColorStop(1, '#471326');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Fine gold outer frame + Bagan geometric corners
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  drawRoyalCorner(ctx, 46, 46, 1, 1);
  drawRoyalCorner(ctx, W - 46, 46, -1, 1);
  drawRoyalCorner(ctx, 46, H - 46, 1, -1);
  drawRoyalCorner(ctx, W - 46, H - 46, -1, -1);

  // Header row (Ivory left, Gold right)
  ctx.fillStyle = '#FFFDF5';
  ctx.font = `800 38px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    fitSingleLine(ctx, sellerName || (isMy ? 'အိမ်လုပ် ရွာထွက်' : 'HOMEMADE'), 560),
    94,
    134
  );

  ctx.fillStyle = '#E7B14A';
  ctx.font = `700 27px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText(isMy ? 'လက်ကမ်း AI' : 'LAT-KAN AI', W - 94, 132);

  // Ivory-framed rounded product photo
  const photoX = 94;
  const photoY = 178;
  const photoW = W - 188;
  const photoH = 602;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.clip();
  drawCoverPhoto(ctx, photoImg, photoX, photoY, photoW, photoH);
  ctx.restore();

  ctx.strokeStyle = '#FFFDF5';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.stroke();

  // Overlapping Sunflower Gold price pill anchored on bottom-left edge of photo
  ctx.font = `800 40px ${FONT_STACK}`;
  const pricePillH = 82;
  const pricePillW = Math.min(460, Math.max(240, ctx.measureText(priceText).width + 78));
  const pricePillX = photoX + 34;
  const pricePillY = photoY + photoH - pricePillH / 2;

  ctx.save();
  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, pricePillH / 2);
  ctx.fillStyle = '#E7B14A';
  ctx.shadowColor = 'rgba(20, 4, 12, 0.35)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#471326';
  ctx.font = `800 40px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    fitSingleLine(ctx, priceText, pricePillW - 40),
    pricePillX + pricePillW / 2,
    pricePillY + 54
  );

  // Gleaming pure-white QR card on bottom-right (maximum contrast on dark plum)
  const qrCardW = 340;
  const qrCardH = 392;
  const qrCardX = W - 94 - qrCardW;
  const qrCardY = 866;
  drawQrCard(ctx, qrImg, {
    x: qrCardX,
    y: qrCardY,
    w: qrCardW,
    h: qrCardH,
    borderColor: '#FFFFFF',
    borderWidth: 0,
    labelColor: '#521A2F',
    isMy,
    shadow: true,
  });

  // Bottom-left ivory & gold typography
  const leftX = 94;
  const leftMaxW = qrCardX - leftX - 38;
  ctx.fillStyle = '#FFFDF5';
  ctx.font = `800 44px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  const titleLines = wrapText(ctx, productName, leftMaxW, 2);
  titleLines.forEach((line, idx) => ctx.fillText(line, leftX, 926 + idx * 58));

  let cursorY = 926 + (titleLines.length - 1) * 58 + 46;
  if (unitGuide) {
    ctx.fillStyle = '#F3D6DD';
    ctx.font = `600 26px ${FONT_STACK}`;
    ctx.fillText(fitSingleLine(ctx, unitGuide, leftMaxW), leftX, cursorY);
    cursorY += 36;
  } else {
    cursorY += 12;
  }

  // Gold-outlined pill on dark plum
  ctx.font = `700 24px ${FONT_STACK}`;
  const fittedPickup = fitSingleLine(ctx, pickupText, leftMaxW - 44);
  const pickupW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 48);
  drawRoundedRect(ctx, leftX, cursorY, pickupW, 56, 28);
  ctx.fillStyle = 'rgba(255, 253, 245, 0.08)';
  ctx.fill();
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF5';
  ctx.fillText(fittedPickup, leftX + 24, cursorY + 37);

  if (showPhonePublicly && contactPhone) {
    ctx.fillStyle = '#F3D6DD';
    ctx.font = `700 23px ${FONT_STACK}`;
    ctx.fillText(`Tel: ${contactPhone}`, leftX, cursorY + 90);
  }

  ctx.fillStyle = 'rgba(243, 214, 221, 0.78)';
  ctx.font = `600 20px ${FONT_STACK}`;
  ctx.fillText(
    isMy ? 'အိမ်တည်နေရာ ဖျက်ပြီး လုံခြုံ' : 'Location metadata stripped',
    leftX,
    qrCardY + qrCardH - 8
  );
}

// ============================================================================
// TEMPLATE 4: ARTISAN VILLAGE ORDER TICKET (Design #4)
// ============================================================================
function renderTicket(ctx, W, H, data) {
  const { photoImg, qrImg, productName, unitGuide, priceText, pickupText, sellerName, showPhonePublicly, contactPhone, isMy } = data;

  const tearY = 894;

  // Top warm cream ticket body
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, tearY);

  // Bottom soft Dusty Rose ticket stub
  ctx.fillStyle = '#F6E5EA';
  ctx.fillRect(0, tearY, W, H - tearY);

  // Centered header + thin gold rule
  const topLabel = sellerName
    ? `${sellerName}  •  ${isMy ? 'အိမ်လုပ်' : 'HOMEMADE'}`
    : isMy
      ? 'အိမ်လုပ် ရွာထွက်  •  လက်ကမ်း AI'
      : 'HOMEMADE  •  LAT-KAN AI';
  ctx.fillStyle = '#6B243E';
  ctx.font = `800 32px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(fitSingleLine(ctx, topLabel, W - 180), W / 2, 108);

  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(220, 136);
  ctx.lineTo(W - 220, 136);
  ctx.stroke();

  // Centered rounded product photo
  const photoX = 96;
  const photoY = 178;
  const photoW = W - 192;
  const photoH = 492;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.shadowColor = 'rgba(82, 26, 47, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 32);
  ctx.clip();
  drawCoverPhoto(ctx, photoImg, photoX, photoY, photoW, photoH);
  ctx.restore();

  // Centered bold product title & portion right above tear line
  ctx.fillStyle = '#521A2F';
  ctx.font = `800 46px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  const titleLines = wrapText(ctx, productName, W - 140, 2);
  const titleY = titleLines.length > 1 ? 746 : 764;
  titleLines.forEach((line, idx) => ctx.fillText(line, W / 2, titleY + idx * 56));

  if (unitGuide) {
    ctx.fillStyle = '#7B5B67';
    ctx.font = `600 27px ${FONT_STACK}`;
    ctx.fillText(
      fitSingleLine(ctx, unitGuide, W - 180),
      W / 2,
      titleY + (titleLines.length - 1) * 56 + 48
    );
  }

  // Perforated dashed horizontal tear line + side ticket punch cutouts
  ctx.save();
  ctx.strokeStyle = '#C9AEB7';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.moveTo(42, tearY);
  ctx.lineTo(W - 42, tearY);
  ctx.stroke();
  ctx.restore();

  // Semicircular cutouts on left & right edge
  const drawNotch = (cx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, tearY, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#E8D8DE';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, tearY, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  };
  drawNotch(0);
  drawNotch(W);

  // Bottom ticket stub: right QR card
  const qrCardW = 326;
  const qrCardH = 376;
  const qrCardX = W - 82 - qrCardW;
  const qrCardY = tearY + 42;
  drawQrCard(ctx, qrImg, {
    x: qrCardX,
    y: qrCardY,
    w: qrCardW,
    h: qrCardH,
    borderColor: '#FFFFFF',
    borderWidth: 0,
    labelColor: '#521A2F',
    isMy,
    shadow: true,
  });

  // Bottom ticket stub: left big price + pills
  const leftX = 88;
  const leftMaxW = qrCardX - leftX - 40;
  ctx.fillStyle = '#6B243E';
  ctx.font = `800 58px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText(fitSingleLine(ctx, priceText, leftMaxW), leftX, tearY + 132);

  // Pickup pill (warm white)
  ctx.font = `700 24px ${FONT_STACK}`;
  const fittedPickup = fitSingleLine(ctx, pickupText, leftMaxW - 44);
  const pickupW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 48);
  drawRoundedRect(ctx, leftX, tearY + 174, pickupW, 56, 28);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.fillStyle = '#521A2F';
  ctx.fillText(fittedPickup, leftX + 24, tearY + 210);

  // Privacy-safe pill (warm white)
  const safeLabel = isMy ? 'အိမ်တည်နေရာ ဖျက်ပြီး' : 'Location Safe (0B EXIF)';
  const safeW = Math.min(leftMaxW, ctx.measureText(safeLabel).width + 48);
  drawRoundedRect(ctx, leftX, tearY + 250, safeW, 52, 26);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.fillStyle = '#7A2E4A';
  ctx.fillText(safeLabel, leftX + 24, tearY + 284);

  if (showPhonePublicly && contactPhone) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `700 23px ${FONT_STACK}`;
    ctx.fillText(`Tel: ${contactPhone}`, leftX, tearY + 348);
  }
}

// ============================================================================
// TEMPLATE 5: MODERN BOUTIQUE SPLIT CARD (Design #5)
// ============================================================================
function renderBoutique(ctx, W, H, data) {
  const { photoImg, qrImg, productName, unitGuide, priceText, pickupText, sellerName, showPhonePublicly, contactPhone, isMy } = data;

  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, W, H);

  // Sleek left vertical two-tone accent bar (Soft Plum top + Sunflower Gold bottom)
  ctx.fillStyle = '#7A2E4A';
  ctx.fillRect(0, 0, 26, Math.round(H * 0.50));
  ctx.fillStyle = '#E7B14A';
  ctx.fillRect(0, Math.round(H * 0.50), 26, H - Math.round(H * 0.50));

  // Generous rounded product photo
  const photoX = 88;
  const photoY = 74;
  const photoW = W - 150; // Asymmetric right breathing room to balance left ribbon
  const photoH = 576;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 34);
  ctx.clip();
  drawCoverPhoto(ctx, photoImg, photoX, photoY, photoW, photoH);
  ctx.restore();

  // Overlapping Floating White Title + Rose Blush Price Bar
  const barX = photoX + 26;
  const barW = photoW - 52;
  const barH = 112;
  const barY = photoY + photoH - 54;

  ctx.save();
  drawRoundedRect(ctx, barX, barY, barW, barH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(59, 26, 38, 0.16)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fill();
  ctx.restore();

  // Rose Blush price pill on right inside floating bar
  ctx.font = `800 32px ${FONT_STACK}`;
  const pricePillH = 66;
  const pricePillW = Math.min(310, Math.max(185, ctx.measureText(priceText).width + 52));
  const pricePillX = barX + barW - 24 - pricePillW;
  const pricePillY = barY + (barH - pricePillH) / 2;

  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, pricePillH / 2);
  ctx.fillStyle = '#D76B7F';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(
    fitSingleLine(ctx, priceText, pricePillW - 28),
    pricePillX + pricePillW / 2,
    pricePillY + 44
  );

  // Product name on left inside floating bar
  const titleMaxW = pricePillX - barX - 50;
  ctx.fillStyle = '#3B1A26';
  ctx.font = `800 34px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText(fitSingleLine(ctx, productName, titleMaxW), barX + 30, barY + 68);

  // Botanical Burmese Jasmine divider across middle
  drawJasmineDivider(ctx, photoX + photoW / 2, 804, Math.min(390, photoW / 2 - 20));

  // Bottom-right plum-bordered QR card
  const qrCardW = 342;
  const qrCardH = 394;
  const qrCardX = W - 62 - qrCardW;
  const qrCardY = 892;
  drawQrCard(ctx, qrImg, {
    x: qrCardX,
    y: qrCardY,
    w: qrCardW,
    h: qrCardH,
    borderColor: '#7A2E4A',
    labelColor: '#7A2E4A',
    isMy,
    shadow: false,
  });

  // Bottom-left airy seller & details column
  const leftX = 96;
  const leftMaxW = qrCardX - leftX - 42;

  ctx.fillStyle = '#6B243E';
  ctx.font = `800 40px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    fitSingleLine(
      ctx,
      sellerName || (isMy ? 'အိမ်လုပ်လက်ရာ' : 'Handmade Local'),
      leftMaxW
    ),
    leftX,
    976
  );

  let cursorY = 1030;
  if (unitGuide) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `600 28px ${FONT_STACK}`;
    ctx.fillText(fitSingleLine(ctx, unitGuide, leftMaxW), leftX, cursorY);
    cursorY += 44;
  } else {
    cursorY += 12;
  }

  // Gold-outlined pickup pill
  ctx.font = `700 24px ${FONT_STACK}`;
  const fittedPickup = fitSingleLine(ctx, pickupText, leftMaxW - 44);
  const pickupW = Math.min(leftMaxW, ctx.measureText(fittedPickup).width + 48);
  drawRoundedRect(ctx, leftX, cursorY, pickupW, 56, 28);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.strokeStyle = '#E7B14A';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#7A2E4A';
  ctx.fillText(fittedPickup, leftX + 24, cursorY + 37);

  if (showPhonePublicly && contactPhone) {
    ctx.fillStyle = '#521A2F';
    ctx.font = `700 23px ${FONT_STACK}`;
    ctx.fillText(`Tel: ${contactPhone}`, leftX, cursorY + 94);
  }

  ctx.fillStyle = '#7B5B67';
  ctx.font = `600 22px ${FONT_STACK}`;
  ctx.fillText(
    isMy ? 'လက်ကမ်း AI • အိမ်တည်နေရာ ဖျက်ပြီး' : 'Lat-Kan AI • GPS Removed',
    leftX,
    qrCardY + qrCardH - 12
  );
}

// ============================================================================
// PUBLIC ENTRY POINT
// ============================================================================
export async function renderSellingPosterPng({
  templateId = 'horizon',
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

  const [photoImg, qrImg] = await Promise.all([
    photoDataUrl ? loadImage(photoDataUrl).catch(() => null) : Promise.resolve(null),
    qrDataUrl ? loadImage(qrDataUrl).catch(() => null) : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const data = {
    photoImg,
    qrImg,
    productName: productName || (isMy ? 'အိမ်လုပ်ထုတ်ကုန်' : 'Homemade Product'),
    unitGuide: unitGuide || '',
    priceMmk: Number(priceMmk || 3000),
    priceText: `${Number(priceMmk || 3000).toLocaleString()} ${isMy ? 'ကျပ်' : 'MMK'}`,
    pickupText: pickupWindow || (isMy ? 'ချိန်းပြီး ယူလို့ရတယ်' : 'Arrange when ordering'),
    sellerName: (sellerName || '').trim(),
    showPhonePublicly,
    contactPhone: (contactPhone || '').trim(),
    isMy,
  };

  switch (templateId) {
    case 'arch':
      renderArch(ctx, W, H, data);
      break;
    case 'royal':
      renderRoyal(ctx, W, H, data);
      break;
    case 'ticket':
      renderTicket(ctx, W, H, data);
      break;
    case 'boutique':
      renderBoutique(ctx, W, H, data);
      break;
    case 'horizon':
    default:
      renderHorizon(ctx, W, H, data);
      break;
  }

  return canvas.toDataURL('image/png');
}

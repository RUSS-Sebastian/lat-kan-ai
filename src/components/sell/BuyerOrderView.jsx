import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Eye,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingBag,
} from 'lucide-react';

const MYANMAR_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

function formatDisplayNumber(val, isMy) {
  const str = Number(val || 0).toLocaleString();
  if (!isMy) return str;
  return str.replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);
}

/**
 * Normalizes a Myanmar local phone number (e.g. 09-791-234-567 or ၀၉...)
 * into E.164 international format (+959791234567) required by `viber://chat?number=`.
 */
function normalizePhoneForViber(rawPhone = '') {
  const ascii = String(rawPhone).replace(/[၀-၉]/g, (d) =>
    String(d.charCodeAt(0) - 0x1040)
  );
  const cleaned = ascii.replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('09') && cleaned.length >= 8) {
    return `+95${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith('959') && cleaned.length >= 10) {
    return `+${cleaned}`;
  }
  return cleaned.startsWith('0') ? `+95${cleaned.slice(1)}` : `+${cleaned}`;
}

/**
 * Stateless Buyer Quick-Order Card (`#o=...` / `#oc=...` / `#order=...`).
 *
 * - External QR Scan (`isSellerPreview = false`): Pure customer-only ordering view.
 *   No Home navigation and no Seller Private Ledger button — only quantity, optional
 *   buyer note, seller Viber/phone (if provided, hidden on public poster), and 1-tap
 *   Viber / SMS / Copy order handoff.
 * - Seller Preview (`isSellerPreview = true`): Triggered from Stage 2 Step 5 so the
 *   seller can inspect what buyers see before sharing and jump cleanly to her ledger.
 */
export default function BuyerOrderView({
  lang = 'my',
  order,
  isSellerPreview = false,
  onOpenSellerLedger,
}) {
  const isMy = lang === 'my';
  const fmt = (n) => formatDisplayNumber(n, isMy);

  const [qty, setQty] = useState(1);
  const [buyerNote, setBuyerNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  if (!order) return null;

  const displayProductName = isMy
    ? order.productNameMy || order.productName
    : order.productNameEn || order.productName;
  const totalMmk = qty * order.priceMmk;
  const noteSuffix = buyerNote.trim() ? ` • ${buyerNote.trim()}` : '';

  const orderMessageMy = `မင်္ဂလာပါရှင် — ${displayProductName} (${order.unitGuide}) ${fmt(qty)} ခု = ${fmt(totalMmk)} ကျပ် (${order.pickupWindow})${noteSuffix} မှာချင်ပါတယ်။`;
  const orderMessageEn = `Hello — I would like to order ${qty}x ${displayProductName} (${order.unitGuide}) = ${totalMmk.toLocaleString()} MMK (${order.pickupWindow})${noteSuffix}.`;
  const orderMessage = isMy ? orderMessageMy : orderMessageEn;

  const cleanPhone = (order.contactPhone || '')
    .replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040))
    .replace(/[^\d+]/g, '');
  const viberIntlPhone = normalizePhoneForViber(cleanPhone);
  const viberHref = viberIntlPhone
    ? `viber://chat?number=${encodeURIComponent(viberIntlPhone)}&text=${encodeURIComponent(orderMessage)}`
    : `viber://forward?text=${encodeURIComponent(orderMessage)}`;
  const smsHref = `sms:${cleanPhone}?body=${encodeURIComponent(orderMessage)}`;

  const handleViberTap = () => {
    // Also copy silently so if a specific iOS Viber build opens the 1-on-1 chat
    // without pre-filling `&text=`, the buyer can simply paste and send.
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(orderMessage).catch(() => {});
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyPhone = async () => {
    if (!cleanPhone) return;
    try {
      await navigator.clipboard.writeText(cleanPhone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setCopiedPhone(false);
    }
  };

  return (
    <section className="animate-fade-up space-y-4 pt-1">
      {/* Seller-Only Preview Indicator (hidden from external buyers scanning QR) */}
      {isSellerPreview && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#FFF7E6] px-3.5 py-2.5 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/60">
          <Eye className="h-4 w-4 shrink-0 text-[#D76B7F]" />
          <span>
            {isMy
              ? 'အစမ်းကြည့်မြင်ကွင်း — ဝယ်သူ စကင်ဖတ်ရင် ဒီပုံစံ မြင်ရပါမယ်'
              : 'Seller preview — this is the exact order card buyers see'}
          </span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#EFE1D6] bg-white shadow-[0_6px_24px_-8px_rgba(122,46,74,0.14)]">
        {/* Royal Plum Header */}
        <div className="bg-gradient-to-br from-[#7A2E4A] to-[#61223A] px-5 py-4 text-white">
          <div className="flex items-center gap-2 text-[#E7B14A]">
            <ShoppingBag className="h-4 w-4" />
            <span className="text-xs font-bold tracking-wide">
              {isMy ? 'အမြန်မှာယူရန် ကတ်' : 'Quick-Order Card'}
            </span>
          </div>
          <h1 className="mt-1 text-xl font-bold leading-snug text-white">
            {displayProductName}
          </h1>
          <p className="mt-0.5 text-xs text-[#FFFDF5]/80">
            {order.unitGuide}
            {order.sellerName ? ` • ${order.sellerName}` : ''}
          </p>
        </div>

        <div className="space-y-4 p-5">
          {/* Unit Price & Pickup Window */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFDF5] px-4 py-3 ring-1 ring-[#EFE1D6]">
            <div>
              <span className="block text-[11px] font-semibold text-[#7B5B67]">
                {isMy ? '၁ ခု ဈေးနှုန်း' : 'Unit price'}
              </span>
              <span className="text-lg font-extrabold text-[#7A2E4A]">
                {fmt(order.priceMmk)} {isMy ? 'ကျပ်' : 'MMK'}
              </span>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7B5B67]">
                <Clock className="h-3 w-3 text-[#D76B7F]" />
                {isMy ? 'ယူနိုင်ချိန်' : 'Pickup'}
              </span>
              <span className="block text-xs font-bold text-[#3B1A26]">
                {order.pickupWindow}
              </span>
            </div>
          </div>

          {/* Seller Phone / Viber inside QR card only (kept hidden on public poster) */}
          {cleanPhone && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFDF5] px-3.5 py-2.5 ring-1 ring-[#EFE1D6]">
              <div className="flex min-w-0 items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#7A2E4A]" />
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-semibold text-[#7B5B67]">
                    {isMy ? 'ရောင်းသူ ဖုန်း / Viber' : 'Seller Phone / Viber'}
                  </span>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="block truncate text-xs font-bold text-[#3B1A26] hover:text-[#7A2E4A]"
                  >
                    {cleanPhone}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyPhone}
                className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
              >
                {copiedPhone
                  ? isMy
                    ? 'ကူးပြီး'
                    : 'Copied'
                  : isMy
                    ? 'နံပါတ်ကူး'
                    : 'Copy'}
              </button>
            </div>
          )}

          {/* Quantity Picker + Instant Total */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-bold text-[#3B1A26]">
                {isMy ? 'အရေအတွက် ရွေးပါ' : 'Select quantity'}
              </span>
              <span className="text-xs font-bold text-[#D76B7F]">
                {isMy ? 'စုစုပေါင်း - ' : 'Total: '}
                {fmt(totalMmk)} {isMy ? 'ကျပ်' : 'MMK'}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label={isMy ? 'လျှော့မယ်' : 'Decrease quantity'}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-xl font-extrabold text-[#3B1A26]">
                {fmt(qty)}
              </span>
              <button
                type="button"
                aria-label={isMy ? 'တိုးမယ်' : 'Increase quantity'}
                onClick={() => setQty((q) => Math.min(30, q + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Optional Buyer Name / Pickup Note */}
          <div>
            <label
              htmlFor="buyer-note-input"
              className="mb-1 block text-xs font-semibold text-[#7B5B67]"
            >
              {isMy
                ? 'ဝယ်သူအမည် / မှတ်ချက် (ထည့်လိုပါက — ရောင်းသူသိရန်)'
                : 'Your name or note (optional — helps seller confirm)'}
            </label>
            <input
              id="buyer-note-input"
              type="text"
              maxLength={60}
              value={buyerNote}
              onChange={(e) => setBuyerNote(e.target.value)}
              placeholder={isMy ? 'ဥပမာ - မမေ (ညနေ ၅:၃၀ လာယူမယ်)' : 'e.g., Ma May (picking up at 5:30)'}
              className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          {/* Live Order Message Preview */}
          <div className="rounded-2xl border border-[#EFE1D6] bg-[#FFF7E6] p-3.5 text-[13.5px] leading-relaxed text-[#3B1A26]">
            <p className="mb-1 text-[11px] font-bold tracking-wide text-[#7A2E4A]">
              {isMy ? 'ပို့မယ့် အမှာစာ' : 'Order message'}
            </p>
            {orderMessage}
          </div>

          {/* 1-Tap Order Actions: Viber + SMS (works offline!) + Copy */}
          <div className="space-y-2.5">
            <a
              href={viberHref}
              onClick={handleViberTap}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A]"
            >
              <Send className="h-4 w-4" />
              <span>{isMy ? 'Viber နဲ့ အမြန်မှာမယ်' : 'Send Order via Viber'}</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={smsHref}
                className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#EFE1D6] bg-[#FFFDF5] text-xs font-bold text-[#7A2E4A] transition hover:border-[#D76B7F]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#D76B7F]" />
                <span>{isMy ? 'SMS ပို့မယ်' : 'Send SMS'}</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#EFE1D6] bg-[#FFFDF5] text-xs font-bold text-[#7A2E4A] transition hover:border-[#D76B7F]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#7A2E4A]" />
                )}
                <span>
                  {copied
                    ? isMy
                      ? 'ကူးပြီးပါပြီ'
                      : 'Copied!'
                    : isMy
                      ? 'အမှာစာ ကူးမယ်'
                      : 'Copy text'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Seller Private Ledger Handoff: ONLY shown in Seller Preview, NEVER to external buyers */}
      {isSellerPreview && onOpenSellerLedger ? (
        <div className="pt-2">
          <p className="mb-2 text-center text-[11px] font-medium text-[#8C6B77]">
            {isMy ? 'ရောင်းသူအတွက်' : 'For the seller'}
          </p>
          <button
            type="button"
            onClick={onOpenSellerLedger}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#7A2E4A]/25 bg-white text-sm font-bold text-[#7A2E4A] shadow-sm transition hover:bg-[#7A2E4A] hover:text-white"
          >
            <span>{isMy ? 'ကိုယ်ပိုင် အရောင်းစာရင်း ဖွင့်မယ်' : 'Open Seller Private Ledger'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <p className="pt-1 text-center text-[11px] font-medium text-[#9A7A86]">
          {isMy ? 'လက်ကမ်း AI ဖြင့် ဖန်တီးထားသည်' : 'Quick-order card powered by Lat-Kan AI'}
        </p>
      )}
    </section>
  );
}

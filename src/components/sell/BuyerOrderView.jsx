import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  MessageSquare,
  Minus,
  Plus,
  Send,
  ShoppingBag,
} from 'lucide-react';

/**
 * Stateless Buyer Quick-Order Card (`#order=...`).
 *
 * Opened automatically when a buyer scans the Order QR on the Selling Picture
 * (or via the seller's 1-tap Preview button). Lets buyers pick quantity ->
 * auto-calculates exact total MMK -> sends a crystal-clear pre-filled Viber,
 * SMS, or copied chat order so rural sellers never struggle with messy chat threads.
 */
export default function BuyerOrderView({
  lang = 'my',
  order,
  onOpenSellerLedger,
}) {
  const isMy = lang === 'my';
  const [qty, setQty] = useState(1);
  const [buyerNote, setBuyerNote] = useState('');
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const totalMmk = qty * order.priceMmk;
  const noteSuffix = buyerNote.trim() ? ` • ${buyerNote.trim()}` : '';

  const orderMessageMy = `မင်္ဂလာပါရှင် — ${order.productName} (${order.unitGuide}) ${qty} ခု = ${totalMmk.toLocaleString()} ကျပ် (${order.pickupWindow} ယူမယ်)${noteSuffix} မှာချင်ပါတယ်။`;
  const orderMessageEn = `Hello — I would like to order ${qty}x ${order.productName} (${order.unitGuide}) = ${totalMmk.toLocaleString()} MMK (Pickup: ${order.pickupWindow})${noteSuffix}.`;
  const orderMessage = isMy ? orderMessageMy : orderMessageEn;

  const viberHref = `viber://forward?text=${encodeURIComponent(orderMessage)}`;
  const cleanPhone = (order.contactPhone || '').replace(/[^\d+]/g, '');
  const smsHref = `sms:${cleanPhone}?body=${encodeURIComponent(orderMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="animate-fade-up space-y-4 pt-1">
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
            {order.productName}
          </h1>
          <p className="mt-0.5 text-xs text-[#FFFDF5]/80">
            {order.unitGuide}
            {order.sellerName ? ` • ${order.sellerName}` : ''}
          </p>
        </div>

        <div className="space-y-4 p-5">
          {/* Unit Price & Care-Time Pickup Window */}
          <div className="flex items-center justify-between rounded-2xl bg-[#FFFDF5] px-4 py-3 ring-1 ring-[#EFE1D6]">
            <div>
              <span className="block text-[11px] font-semibold text-[#7B5B67]">
                {isMy ? '၁ ခု ဈေးနှုန်း' : 'Unit price'}
              </span>
              <span className="text-lg font-extrabold text-[#7A2E4A]">
                {order.priceMmk.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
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

          {/* Quantity Picker + Instant Total */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-bold text-[#3B1A26]">
                {isMy ? 'အရေအတွက် ရွေးပါ' : 'Select quantity'}
              </span>
              <span className="text-xs font-bold text-[#D76B7F]">
                {isMy ? 'စုစုပေါင်း - ' : 'Total: '}
                {totalMmk.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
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
                {qty}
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
              placeholder={isMy ? 'ဥပမာ - မမေ (၅:၃၀ လာယူမယ်)' : 'e.g., Ma May (coming at 5:30)'}
              className="h-10 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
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

      {/* Clearly Separated Seller Handoff to PIN Sales Ledger */}
      {onOpenSellerLedger && (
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
      )}
    </section>
  );
}

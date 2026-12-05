// Day 2: PulseOrder Pricing Engine
// Edit discount rules or thresholds here and run the CI Gate to test your changes!

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 12;

const PROMO_CODES = {
  BOOTCAMP10: 0.10,
  DEVOPS20: 0.20,
};

export function calculateOrderSummary(items, promoCode = null, taxRate = 0.08) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  if (taxRate < 0 || taxRate > 0.5) {
    throw new Error('Tax rate must be between 0 and 0.5');
  }

  let subtotal = 0;
  for (const item of items) {
    if (typeof item.price !== 'number' || item.price < 0 || item.quantity <= 0) {
      throw new Error(`Invalid item payload for ${item.name || 'unknown'}`);
    }
    subtotal += item.price * item.quantity;
  }

  const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : null;
  const discountRate = normalizedPromo && PROMO_CODES[normalizedPromo] ? PROMO_CODES[normalizedPromo] : 0;
  const discountAmount = roundCurrency(subtotal * discountRate);
  const discountedSubtotal = roundCurrency(subtotal - discountAmount);

  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = roundCurrency(discountedSubtotal * taxRate);
  const total = roundCurrency(discountedSubtotal + tax + shipping);

  return {
    subtotal: roundCurrency(subtotal),
    discountAmount,
    discountedSubtotal,
    shipping,
    tax,
    total,
    appliedPromo: discountRate > 0 ? normalizedPromo : null,
  };
}

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOrderSummary } from '../src/orderPricing.js';

test('calculates standard order below free shipping threshold', () => {
  const result = calculateOrderSummary(
    [{ name: 'Mechanical Keyboard', price: 60, quantity: 1 }],
    null,
    0.10
  );

  assert.equal(result.subtotal, 60);
  assert.equal(result.discountAmount, 0);
  assert.equal(result.shipping, 12);
  assert.equal(result.tax, 6);
  assert.equal(result.total, 78);
});

test('applies DEVOPS20 promo code and grants free shipping above $100 net', () => {
  const result = calculateOrderSummary(
    [
      { name: 'Cloud Architecture Book', price: 50, quantity: 2 },
      { name: 'USB-C Dock', price: 50, quantity: 1 },
    ],
    'devops20',
    0.08
  );

  // Subtotal = 150, 20% discount = 30 -> net = 120 (>= 100 so free shipping)
  assert.equal(result.subtotal, 150);
  assert.equal(result.discountAmount, 30);
  assert.equal(result.discountedSubtotal, 120);
  assert.equal(result.shipping, 0);
  assert.equal(result.tax, 9.6);
  assert.equal(result.total, 129.6);
  assert.equal(result.appliedPromo, 'DEVOPS20');
});

test('rejects empty cart and negative prices', () => {
  assert.throws(
    () => calculateOrderSummary([]),
    /Order must contain at least one item/
  );

  assert.throws(
    () => calculateOrderSummary([{ name: 'Bad Item', price: -5, quantity: 1 }]),
    /Invalid item payload/
  );
});

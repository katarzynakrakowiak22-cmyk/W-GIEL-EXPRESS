import test from 'node:test';
import assert from 'node:assert/strict';
import { addProductToCart, availableStock, calculateCartTotal, setCartQuantity } from './cart.js';

const product = (id = 'coal-1', stock_tonnes = 3, price_grosze = 12500) => ({
  id, stock_tonnes, price_grosze
});

test('stock is a non-negative whole number of tonnes', () => {
  assert.equal(availableStock(product('a', 3.9)), 3);
  assert.equal(availableStock(product('a', -2)), 0);
  assert.equal(availableStock(product('a', 'invalid')), 0);
});

test('adding a product starts at one tonne and increments existing line', () => {
  const p = product();
  const first = addProductToCart([], p);
  assert.equal(first.reason, null);
  assert.deepEqual(first.cart, [{ product: p, quantity: 1 }]);
  const second = addProductToCart(first.cart, p);
  assert.equal(second.cart[0].quantity, 2);
});

test('adding cannot exceed available stock', () => {
  const p = product('a', 1);
  const cart = [{ product: p, quantity: 1 }];
  const result = addProductToCart(cart, p);
  assert.equal(result.reason, 'limit');
  assert.equal(result.cart[0].quantity, 1);
});

test('unavailable products cannot be added', () => {
  const result = addProductToCart([], product('a', 0));
  assert.equal(result.reason, 'unavailable');
  assert.deepEqual(result.cart, []);
});

test('manual quantity is floored and clamped to stock', () => {
  const p = product('a', 4);
  const cart = [{ product: p, quantity: 1 }];
  assert.equal(setCartQuantity(cart, 'a', 2.8).cart[0].quantity, 2);
  assert.equal(setCartQuantity(cart, 'a', 99).cart[0].quantity, 4);
  assert.equal(setCartQuantity(cart, 'a', 0).cart[0].quantity, 1);
});

test('removes a cart line if its stock becomes unavailable', () => {
  const cart = [{ product: product('a', 0), quantity: 2 }];
  const result = setCartQuantity(cart, 'a', 2);
  assert.equal(result.reason, 'unavailable');
  assert.deepEqual(result.cart, []);
});

test('cart total uses promotional price when available', () => {
  const cart = [
    { product: { ...product('a', 3, 12000), promo_price_grosze: 10000 }, quantity: 2 },
    { product: product('b', 3, 5000), quantity: 1 }
  ];
  assert.equal(calculateCartTotal(cart), 25000);
});

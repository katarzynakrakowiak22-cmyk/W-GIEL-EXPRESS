export function availableStock(product) {
  return Math.max(0, Math.floor(Number(product?.stock_tonnes) || 0));
}

export function addProductToCart(cart, product) {
  const stock = availableStock(product);
  if (stock < 1) return { cart, reason: 'unavailable' };
  const existing = cart.find(item => item.product.id === product.id);
  if (existing && existing.quantity >= stock) return { cart, reason: 'limit' };
  if (existing) {
    return {
      cart: cart.map(item => item.product.id === product.id
        ? { ...item, quantity: Math.min(stock, item.quantity + 1) }
        : item),
      reason: null
    };
  }
  return { cart: [...cart, { product, quantity: 1 }], reason: null };
}

export function setCartQuantity(cart, productId, rawQuantity) {
  const item = cart.find(entry => entry.product.id === productId);
  if (!item) return { cart, reason: null };
  const stock = availableStock(item.product);
  if (stock < 1) {
    return { cart: cart.filter(entry => entry.product.id !== productId), reason: 'unavailable' };
  }
  const quantity = Math.max(1, Math.min(stock, 9999, Math.floor(Number(rawQuantity) || 1)));
  return {
    cart: cart.map(entry => entry.product.id === productId ? { ...entry, quantity } : entry),
    reason: null
  };
}

export function calculateCartTotal(cart) {
  return cart.reduce((sum, item) => {
    const unitPrice = Number(item.product.promo_price_grosze || item.product.price_grosze) || 0;
    return sum + unitPrice * item.quantity;
  }, 0);
}

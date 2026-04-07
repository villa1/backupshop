// cart-helpers will reference checkout types once the checkout components are ported.
// For now, use inline type to avoid circular dependency.

interface CartItem {
  quantity: number;
  plant?: { price: number };
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + (item.plant?.price || 0) * item.quantity, 0);
}

export function getCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

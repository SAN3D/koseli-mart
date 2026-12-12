// Shopping cart kept in memory for the interface stage.
// Prices, availability and coupons come from the shared store, so admin changes apply here at once.
import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { useOperations, type Substitute } from '@/lib/operations';

export type CartLine = { productId: string; qty: number };

type CartValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  total: number; // amount the customer pays, after any coupon
  couponCode: string | null;
  applyCoupon: (code: string) => boolean;
  clearCoupon: () => void;
  substitute: Substitute;
  setSubstitute: (choice: Substitute) => void;
  hasUnavailable: boolean;
  isAvailable: (productId: string) => boolean;
  qtyOf: (productId: string) => number;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartValue>({
  lines: [],
  count: 0,
  subtotal: 0,
  discount: 0,
  total: 0,
  couponCode: null,
  applyCoupon: () => false,
  clearCoupon: () => {},
  substitute: 'replace',
  setSubstitute: () => {},
  hasUnavailable: false,
  isAvailable: () => true,
  qtyOf: () => 0,
  add: () => {},
  setQty: () => {},
  clear: () => {},
});

const demoLines: CartLine[] = [
  { productId: 'p-tomato', qty: 2 },
  { productId: 'p-potato', qty: 1 },
];

export function CartProvider({ children }: PropsWithChildren) {
  const { priceOf, isOnSale, coupons } = useOperations();
  const [lines, setLines] = useState<CartLine[]>(demoLines);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [substitute, setSubstitute] = useState<Substitute>('replace');

  const value = useMemo<CartValue>(() => {
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    // Only items that are on sale count towards the total.
    const subtotal = lines
      .filter((l) => isOnSale(l.productId))
      .reduce((sum, line) => sum + priceOf(line.productId) * line.qty, 0);
    // A coupon counts only while it is active in the admin screen.
    const coupon = couponCode ? coupons.find((c) => c.code === couponCode && c.active) : undefined;
    const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
    return {
      lines,
      count,
      subtotal,
      discount,
      total: subtotal - discount,
      couponCode: coupon ? coupon.code : null,
      applyCoupon: (code) => {
        const found = coupons.find((c) => c.code === code.trim().toUpperCase() && c.active);
        if (!found) return false;
        setCouponCode(found.code);
        return true;
      },
      clearCoupon: () => setCouponCode(null),
      substitute,
      setSubstitute,
      hasUnavailable: lines.some((l) => !isOnSale(l.productId)),
      isAvailable: isOnSale,
      qtyOf: (productId) => lines.find((l) => l.productId === productId)?.qty ?? 0,
      add: (productId, qty = 1) =>
        setLines((current) => {
          const existing = current.find((l) => l.productId === productId);
          if (existing) {
            return current.map((l) =>
              l.productId === productId ? { ...l, qty: l.qty + qty } : l,
            );
          }
          return [...current, { productId, qty }];
        }),
      setQty: (productId, qty) =>
        setLines((current) =>
          qty <= 0
            ? current.filter((l) => l.productId !== productId)
            : current.map((l) => (l.productId === productId ? { ...l, qty } : l)),
        ),
      clear: () => {
        setLines([]);
        setCouponCode(null);
      },
    };
  }, [lines, couponCode, substitute, priceOf, isOnSale, coupons]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  return useContext(CartContext);
}

// Orders, stock, prices and delivery records shared by the customer, staff and admin screens.
// Kept in memory for the interface stage. The database step replaces this with Supabase, and
// live updates across devices come from there.
import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { findProduct, products, type Product } from '@/data/mock';

export type OrderStatus = 'New' | 'Packed' | 'Out for delivery' | 'Delivered' | 'Failed' | 'Cancelled';
export type ProofKind = 'Photo' | 'Signature';

export const LOW_STOCK = 3;
export const failReasons = ['Customer not answering', 'Wrong address', 'Customer refused', 'Shop closed'];
export const adjustReasons = ['Received new stock', 'Counted at closing', 'Damaged or expired', 'Correction'];
export const cancelReasons = ['Customer asked to cancel', 'Item not available', 'Duplicate order', 'Other'];
export const riders = ['Ramesh (Bike 1)', 'Suman (Bike 2)', 'Anita (Bike 3)'];
export const EXPIRY_WARNING_DAYS = 7;

export type Coupon = { code: string; percent: number; active: boolean };
export type Purchase = {
  id: string;
  supplier: string;
  productId: string;
  qty: number;
  status: 'Ordered' | 'Received';
  date: string;
};

export type Substitute = 'replace' | 'call';

export type BulkRequest = {
  id: string;
  date: string;
  name: string;
  phone: string;
  detail: string;
  neededBy: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  name: string;
  qty: number;
  unit: string;
  price: number;
  packed: boolean;
  missing: boolean;
};

export type Order = {
  no: string;
  status: OrderStatus;
  placedAt: string;
  customer: string;
  phone: string;
  address: string;
  note: string;
  paidOnline: boolean;
  items: OrderItem[];
  proof?: ProofKind;
  failReason?: string;
  rider?: string;
  cancelReason?: string;
  discount?: number;
  couponCode?: string;
  substitute?: Substitute;
  events: { status: OrderStatus; at: string }[];
};

export type StockEntry = {
  id: string;
  at: string;
  productName: string;
  before: number;
  after: number;
  reason: string;
  note: string;
};

export type NewOrder = {
  customer: string;
  phone: string;
  address: string;
  note: string;
  paidOnline: boolean;
  discount?: number;
  couponCode?: string;
  substitute?: Substitute;
  lines: { productId: string; name: string; qty: number; unit: string; price: number }[];
};

type OperationsValue = {
  orders: Order[];
  stock: Record<string, number>;
  log: StockEntry[];
  prices: Record<string, number>;
  available: Record<string, boolean>;
  findOrder: (no: string) => Order | undefined;
  placeOrder: (input: NewOrder) => string;
  setItemPacked: (no: string, itemId: string, packed: boolean) => void;
  markPacked: (no: string) => void;
  reportMissing: (no: string, itemId: string) => void;
  startDelivery: (no: string) => void;
  markDelivered: (no: string, proof: ProofKind) => void;
  markFailed: (no: string, reason: string) => void;
  reschedule: (no: string) => void;
  adjustStock: (productId: string, count: number, reason: string, note: string) => void;
  setPrice: (productId: string, price: number) => void;
  setAvailable: (productId: string, on: boolean) => void;
  cancelOrder: (no: string, reason: string) => void;
  setItemQty: (no: string, itemId: string, qty: number) => void;
  assignRider: (no: string, rider: string) => void;
  expiry: Record<string, string>;
  setExpiry: (productId: string, date: string) => void;
  blocked: Record<string, boolean>;
  setBlocked: (phone: string, on: boolean) => void;
  coupons: Coupon[];
  addCoupon: (code: string, percent: number) => void;
  toggleCoupon: (code: string) => void;
  purchases: Purchase[];
  addPurchase: (supplier: string, productId: string, qty: number) => void;
  receivePurchase: (id: string) => void;
  priceOf: (productId: string) => number;
  isOnSale: (productId: string) => boolean;
  festival: boolean;
  setFestival: (on: boolean) => void;
  bulkRequests: BulkRequest[];
  addBulkRequest: (input: Omit<BulkRequest, 'id' | 'date'>) => void;
};

const OperationsContext = createContext<OperationsValue | null>(null);

// Times shown on the sample orders, and the clock used for new events.
function clock(): string {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function orderTotal(order: Order): number {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return subtotal - (order.discount ?? 0);
}

// Turns cart lines into order lines, using the product's name, unit and price.
// The price is read at the moment of ordering, so admin price changes apply to new orders.
export function orderLinesFrom(
  cart: { productId: string; qty: number }[],
  priceOf: (productId: string) => number,
): NewOrder['lines'] {
  return cart.map((line) => {
    const p = findProduct(line.productId);
    return {
      productId: line.productId,
      name: p?.name ?? line.productId,
      qty: line.qty,
      unit: p?.unit ?? '',
      price: priceOf(line.productId),
    };
  });
}

export function productById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

const sellable = products.filter((p) => !p.licensePending);
const chain: OrderStatus[] = ['New', 'Packed', 'Out for delivery', 'Delivered'];

type Customer = { name: string; phone: string; address: string; note: string };

// Sample orders for the demo. They are replaced by real orders from the database later.
function seed(
  no: string,
  status: OrderStatus,
  placedAt: string,
  who: Customer,
  paidOnline: boolean,
  start: number,
  count: number,
): Order {
  const packed = status !== 'New';
  const items: OrderItem[] = sellable.slice(start, start + count).map((p, i) => ({
    id: `${no}-${i}`,
    productId: p.id,
    name: p.name,
    qty: 1 + (i % 2),
    unit: p.unit,
    price: p.price,
    packed,
    missing: false,
  }));
  const steps: OrderStatus[] =
    status === 'Failed' ? ['New', 'Packed', 'Out for delivery', 'Failed'] : chain.slice(0, chain.indexOf(status) + 1);
  return {
    no,
    status,
    placedAt,
    customer: who.name,
    phone: who.phone,
    address: who.address,
    note: who.note,
    paidOnline,
    items,
    events: steps.map((s) => ({ status: s, at: placedAt })),
  };
}

const phone = '+977 98XXXXXXXX';
const seedOrders: Order[] = [
  seed('KM-482931', 'New', '9:40 AM', { name: 'Gita Karki', phone, address: 'Ward 4, Kohalpur, Banke', note: '' }, false, 0, 4),
  seed('KM-482926', 'New', '9:52 AM', { name: 'Hari Chaudhary', phone, address: 'Ward 7, Kohalpur, Banke', note: '' }, false, 4, 5),
  seed('KM-482924', 'Packed', '10:01 AM', { name: 'Maya Tharu', phone, address: 'Ward 2, Kohalpur, Banke', note: '' }, false, 9, 2),
  seed('KM-482903', 'Out for delivery', '9:40 AM', { name: 'Sita Gurung', phone, address: 'Ward 4, Kohalpur, Banke', note: 'Gate is blue. Call on arrival.' }, false, 11, 3),
  seed('KM-482907', 'Packed', '10:05 AM', { name: 'Ram Thapa', phone, address: 'Ward 7, Kohalpur, Banke', note: 'Second floor, bell says Thapa.' }, false, 14, 4),
  seed('KM-482911', 'Packed', '10:12 AM', { name: 'Bishnu Oli', phone, address: 'Ward 2, Kohalpur, Banke', note: '' }, true, 18, 2),
  seed('KM-482913', 'New', '11 Dec, 09:14', { name: 'Sita Gurung', phone, address: 'Ward 10, Kohalpur, Banke', note: 'Gate is blue. Call on arrival.' }, false, 20, 2),
  seed('KM-482801', 'Delivered', '10 Dec, 12:11', { name: 'Sita Gurung', phone, address: 'Ward 10, Kohalpur, Banke', note: '' }, false, 22, 2),
];

export function OperationsProvider({ children }: PropsWithChildren) {
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [stock, setStock] = useState<Record<string, number>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.stock])),
  );
  const [log, setLog] = useState<StockEntry[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [available, setAvailable] = useState<Record<string, boolean>>({});
  const [expiry, setExpiryMap] = useState<Record<string, string>>({});
  const [blocked, setBlockedMap] = useState<Record<string, boolean>>({});
  const [coupons, setCoupons] = useState<Coupon[]>([
    { code: 'WELCOME10', percent: 10, active: true },
    { code: 'DASHAIN5', percent: 5, active: false },
  ]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [festival, setFestival] = useState(false);
  const [bulkRequests, setBulkRequests] = useState<BulkRequest[]>([]);

  const value = useMemo<OperationsValue>(() => {
    // Changes one order, but only when the order is at the step the change expects.
    const change = (no: string, from: OrderStatus[], next: (o: Order) => Order) =>
      setOrders((current) => current.map((o) => (o.no === no && from.includes(o.status) ? next(o) : o)));
    const moveTo = (o: Order, status: OrderStatus, extra: Partial<Order> = {}): Order => ({
      ...o,
      ...extra,
      status,
      events: [...o.events, { status, at: clock() }],
    });

    return {
      orders,
      stock,
      log,
      prices,
      available,
      findOrder: (no) => orders.find((o) => o.no === no),
      priceOf: (productId) => prices[productId] ?? productById(productId)?.price ?? 0,
      // On sale means: shown in the shop, licensed, and in stock.
      isOnSale: (productId) => {
        const p = productById(productId);
        return !!p && !p.licensePending && available[productId] !== false && (stock[productId] ?? 0) > 0;
      },
      festival,
      setFestival,
      bulkRequests,
      addBulkRequest: (input) =>
        setBulkRequests((current) => [
          { ...input, id: `BR-${Date.now().toString().slice(-5)}`, date: clock() },
          ...current,
        ]),

      placeOrder: (input) => {
        const no = `KM-${Date.now().toString().slice(-6)}`;
        const at = clock();
        const items: OrderItem[] = input.lines.filter((line) => line.qty > 0).map((line, i) => ({
          id: `${no}-${i}`,
          productId: line.productId,
          name: line.name,
          qty: line.qty,
          unit: line.unit,
          price: line.price,
          packed: false,
          missing: false,
        }));
        const order: Order = {
          no,
          status: 'New',
          placedAt: at,
          customer: input.customer,
          phone: input.phone,
          address: input.address,
          note: input.note,
          discount: input.discount ?? 0,
          couponCode: input.couponCode,
          substitute: input.substitute ?? 'replace',
          paidOnline: input.paidOnline,
          items,
          events: [{ status: 'New', at }],
        };
        setOrders((current) => [order, ...current]);

        // Stock goes down with each order, and every change is written to the stock log.
        const entries: StockEntry[] = input.lines.map((line, i) => {
          const before = stock[line.productId] ?? 0;
          return {
            id: `${no}-log-${i}`,
            at,
            productName: line.name,
            before,
            after: Math.max(0, before - line.qty),
            reason: 'Order placed',
            note: no,
          };
        });
        setStock((current) => {
          const next = { ...current };
          for (const line of input.lines) {
            next[line.productId] = Math.max(0, (next[line.productId] ?? 0) - line.qty);
          }
          return next;
        });
        setLog((current) => [...entries.reverse(), ...current]);
        return no;
      },

      setItemPacked: (no, itemId, packed) =>
        change(no, ['New'], (o) => ({
          ...o,
          items: o.items.map((i) => (i.id === itemId ? { ...i, packed, missing: packed ? false : i.missing } : i)),
        })),

      markPacked: (no) =>
        change(no, ['New'], (o) => moveTo(o, 'Packed')),

      reportMissing: (no, itemId) =>
        change(no, ['New', 'Packed'], (o) => ({
          ...o,
          items: o.items.map((i) => (i.id === itemId ? { ...i, missing: true, packed: false } : i)),
        })),

      startDelivery: (no) => change(no, ['Packed'], (o) => moveTo(o, 'Out for delivery')),

      markDelivered: (no, proof) => change(no, ['Out for delivery'], (o) => moveTo(o, 'Delivered', { proof })),

      markFailed: (no, reason) => change(no, ['Out for delivery'], (o) => moveTo(o, 'Failed', { failReason: reason })),

      reschedule: (no) =>
        change(no, ['Failed'], (o) => moveTo(o, 'Packed', { failReason: undefined })),

      adjustStock: (productId, count, reason, note) => {
        const before = stock[productId] ?? 0;
        const after = Math.max(0, count);
        setStock((current) => ({ ...current, [productId]: after }));
        setLog((current) => [
          {
            id: `adj-${Date.now()}`,
            at: clock(),
            productName: productById(productId)?.name ?? productId,
            before,
            after,
            reason,
            note,
          },
          ...current,
        ]);
      },

      setPrice: (productId, price) => setPrices((current) => ({ ...current, [productId]: price })),
      setAvailable: (productId, on) => setAvailable((current) => ({ ...current, [productId]: on })),

      cancelOrder: (no, reason) => {
        const at = clock();
        const target = orders.find((o) => o.no === no);
        if (!target || (target.status !== 'New' && target.status !== 'Packed')) return;
        change(no, ['New', 'Packed'], (o) => moveTo(o, 'Cancelled', { cancelReason: reason }));
        // Items go back on the shelf and every change is logged.
        setStock((current) => {
          const next = { ...current };
          for (const item of target.items) next[item.productId] = (next[item.productId] ?? 0) + item.qty;
          return next;
        });
        setLog((current) => [
          ...target.items.map((item, i) => ({
            id: `${no}-cancel-${i}`,
            at,
            productName: item.name,
            before: stock[item.productId] ?? 0,
            after: (stock[item.productId] ?? 0) + item.qty,
            reason: 'Order cancelled',
            note: no,
          })),
          ...current,
        ]);
      },

      setItemQty: (no, itemId, qty) =>
        change(no, ['New'], (o) => ({
          ...o,
          items: o.items
            .map((i) => (i.id === itemId ? { ...i, qty: Math.max(0, qty) } : i))
            .filter((i) => i.qty > 0),
        })),

      assignRider: (no, rider) => change(no, ['Packed'], (o) => ({ ...o, rider })),

      expiry,
      setExpiry: (productId, date) => setExpiryMap((current) => ({ ...current, [productId]: date })),

      blocked,
      setBlocked: (phone, on) => setBlockedMap((current) => ({ ...current, [phone]: on })),

      coupons,
      addCoupon: (code, percent) =>
        setCoupons((current) => [{ code: code.toUpperCase(), percent, active: true }, ...current]),
      toggleCoupon: (code) =>
        setCoupons((current) => current.map((c) => (c.code === code ? { ...c, active: !c.active } : c))),

      purchases,
      addPurchase: (supplier, productId, qty) =>
        setPurchases((current) => [
          { id: `PO-${Date.now().toString().slice(-5)}`, supplier, productId, qty, status: 'Ordered', date: clock() },
          ...current,
        ]),
      receivePurchase: (id) => {
        const po = purchases.find((p) => p.id === id);
        if (!po || po.status === 'Received') return;
        setPurchases((current) => current.map((p) => (p.id === id ? { ...p, status: 'Received' } : p)));
        const before = stock[po.productId] ?? 0;
        setStock((current) => ({ ...current, [po.productId]: before + po.qty }));
        setLog((current) => [
          {
            id: `${id}-received`,
            at: clock(),
            productName: productById(po.productId)?.name ?? po.productId,
            before,
            after: before + po.qty,
            reason: 'Received new stock',
            note: id,
          },
          ...current,
        ]);
      },
    };
  }, [orders, stock, log, prices, available, expiry, blocked, coupons, purchases, festival, bulkRequests]);

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
}

export function useOperations(): OperationsValue {
  const value = useContext(OperationsContext);
  if (!value) throw new Error('useOperations must be used inside OperationsProvider');
  return value;
}

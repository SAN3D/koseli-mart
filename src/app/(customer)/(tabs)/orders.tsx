import { GuestGate } from '@/components/guest-gate';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { rs } from '@/lib/format';
import { orderTotal, useOperations, type OrderStatus } from '@/lib/operations';

const pillTone: Record<OrderStatus, 'primary' | 'neutral' | 'warning' | 'danger'> = {
  New: 'primary',
  Packed: 'warning',
  'Out for delivery': 'warning',
  Delivered: 'neutral',
  Failed: 'danger',
  Cancelled: 'neutral',
};

// The customer's orders. Status follows the staff side live, because both read the same order list.
function OrdersScreen() {
  const router = useRouter();
  const t = useTokens();
  const { orders } = useOperations();

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Txt variant="h1">My orders</Txt>

      {orders.map((order) => (
        <Pressable
          key={order.no}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/order/[no]', params: { no: order.no } })}>
          <Card>
            <Row>
              <Txt variant="label">{order.no}</Txt>
              <Pill label={order.status} tone={pillTone[order.status]} />
            </Row>
            <Row>
              <Txt variant="small" tone="muted">
                {order.placedAt}
              </Txt>
              <Txt variant="label">{rs(orderTotal(order))}</Txt>
            </Row>
          </Card>
        </Pressable>
      ))}
      <View />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 12 },
});

export default function GatedOrdersScreen() {
  return (
    <GuestGate title="My orders" message="Sign in to see the orders you have placed.">
      <OrdersScreen />
    </GuestGate>
  );
}

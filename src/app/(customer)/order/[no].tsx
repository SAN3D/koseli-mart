import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppBar, Card, Pill, Row, Screen, Txt, useTokens } from '@/components/ui/kit';
import { rs } from '@/lib/format';
import { orderTotal, useOperations, type OrderStatus } from '@/lib/operations';

const steps: OrderStatus[] = ['New', 'Packed', 'Out for delivery', 'Delivered'];
const stepLabels = ['Order placed', 'Packed', 'Out for delivery', 'Delivered'];

// Live tracking: the status is read from the shared order list, so it moves as staff update it.
export default function OrderTrackingScreen() {
  const t = useTokens();
  const router = useRouter();
  const { no = '' } = useLocalSearchParams<{ no: string }>();
  const { findOrder } = useOperations();
  const order = findOrder(no);

  if (!order) {
    return (
      <Screen>
        <AppBar title={no} onBack={() => router.replace('/orders')} />
        <Txt variant="body">We could not find this order.</Txt>
      </Screen>
    );
  }

  const failed = order.status === 'Failed';
  const current = failed ? steps.indexOf('Out for delivery') : steps.indexOf(order.status);
  const missing = order.items.filter((i) => i.missing);

  return (
    <Screen scroll>
      {/* Back goes to the orders list, not to the checkout screens the order came from. */}
      <AppBar title={order.no} onBack={() => router.replace('/orders')} />

      <Card style={styles.steps}>
        {stepLabels.map((label, index) => {
          const done = index <= current;
          return (
            <Row key={label}>
              <View style={styles.stepLeft}>
                <View style={[styles.dot, { backgroundColor: done ? t.primary : t.backgroundSelected }]} />
                {index < stepLabels.length - 1 ? (
                  <View style={[styles.line, { backgroundColor: index < current ? t.primary : t.border }]} />
                ) : null}
              </View>
              <Txt variant="label" tone={done ? 'text' : 'muted'} style={styles.stepLabel}>
                {label}
              </Txt>
              {index === current && !failed && order.status !== 'Delivered' ? <Pill label="Now" tone="primary" /> : null}
            </Row>
          );
        })}
      </Card>

      {order.status === 'Cancelled' ? (
        <Card>
          <Txt variant="label">Order cancelled</Txt>
          <Txt variant="small" tone="muted">
            {order.cancelReason}. If you paid online, we will contact you about your refund.
          </Txt>
        </Card>
      ) : null}

      {failed ? (
        <Card>
          <Txt variant="label">Delivery not completed</Txt>
          <Txt variant="small" tone="muted">
            {order.failReason}. We will call you to arrange a new delivery.
          </Txt>
        </Card>
      ) : null}

      {order.status === 'Delivered' ? (
        <Card>
          <Txt variant="label">Delivered</Txt>
          <Txt variant="small" tone="muted">
            Thank you for shopping with us.
          </Txt>
        </Card>
      ) : null}

      {missing.length > 0 ? (
        <Card>
          <Txt variant="label">Some items are not available</Txt>
          <Txt variant="small" tone="muted">
            {missing.map((i) => i.name).join(', ')}. We will contact you about these.
          </Txt>
        </Card>
      ) : null}

      <Card style={styles.delivery}>
        <Txt variant="label">Delivering to</Txt>
        <Txt variant="small">{order.address}</Txt>
        <Txt variant="label">
          {order.paidOnline ? 'Paid online' : `Pay ${rs(orderTotal(order))} in cash on delivery`}
        </Txt>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  steps: { gap: 14 },
  stepLeft: { width: 16, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7 },
  line: { width: 2, height: 22, marginTop: 2 },
  stepLabel: { flex: 1 },
  delivery: { gap: 4 },
});

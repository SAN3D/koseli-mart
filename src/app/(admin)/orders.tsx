import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBar, Button, Card, Pill, RadioRow, Row, Stepper, Txt, useTokens } from '@/components/ui/kit';
import { rs } from '@/lib/format';
import { cancelReasons, orderTotal, useOperations } from '@/lib/operations';

// Every order. A new order can have items changed; a new or packed order can be cancelled.
export default function AdminOrdersScreen() {
  const t = useTokens();
  const { orders, setItemQty, cancelOrder, bulkRequests } = useOperations();
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [reason, setReason] = useState(cancelReasons[0]);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <AppBar title="Orders" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Txt variant="label">Bulk and event requests</Txt>
          {bulkRequests.length === 0 ? (
            <Txt variant="small" tone="muted">
              No requests yet.
            </Txt>
          ) : null}
          {bulkRequests.map((r) => (
            <View key={r.id} style={styles.gap}>
              <Txt variant="label">
                {r.name} · {r.phone}
              </Txt>
              <Txt variant="small">{r.detail}</Txt>
              <Txt variant="caption" tone="muted">
                {r.neededBy ? `Needed by ${r.neededBy} · ` : ''}Sent {r.date}
              </Txt>
            </View>
          ))}
        </Card>

        {orders.map((order) => {
          const editable = order.status === 'New';
          const cancellable = order.status === 'New' || order.status === 'Packed';
          return (
            <Card key={order.no} style={styles.card}>
              <Row>
                <Txt variant="label">{order.no}</Txt>
                <Pill label={order.status} tone={order.status === 'Cancelled' ? 'danger' : 'neutral'} />
              </Row>
              <Txt variant="caption" tone="muted">
                {order.customer} · {order.address} · {rs(orderTotal(order))}
              </Txt>

              {order.items.map((item) => (
                <Row key={item.id}>
                  <Txt variant="small" style={styles.grow}>
                    {item.name}
                  </Txt>
                  {editable ? (
                    <Stepper value={item.qty} min={0} max={99} onChange={(qty) => setItemQty(order.no, item.id, qty)} />
                  ) : (
                    <Txt variant="small" tone="muted">
                      × {item.qty}
                    </Txt>
                  )}
                </Row>
              ))}

              {order.cancelReason ? (
                <Txt variant="caption" tone="danger">
                  Cancelled: {order.cancelReason}
                </Txt>
              ) : null}

              {cancellable && cancelling !== order.no ? (
                <Button label="Cancel order" variant="danger" onPress={() => setCancelling(order.no)} />
              ) : null}

              {cancelling === order.no ? (
                <View style={styles.gap}>
                  <Txt variant="label">Why cancel?</Txt>
                  {cancelReasons.map((item) => (
                    <RadioRow key={item} label={item} selected={reason === item} onPress={() => setReason(item)} />
                  ))}
                  <Button
                    label="Confirm cancel"
                    variant="danger"
                    onPress={() => {
                      cancelOrder(order.no, reason);
                      setCancelling(null);
                    }}
                  />
                  <Button label="Keep order" variant="ghost" onPress={() => setCancelling(null)} />
                </View>
              ) : null}
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { gap: 8 },
  grow: { flex: 1 },
  gap: { gap: 8 },
});

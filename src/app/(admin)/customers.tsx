import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { AppBar, Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { rs } from '@/lib/format';
import { orderTotal, useOperations } from '@/lib/operations';

// Customers, built from their orders. Blocked customers cannot place new orders.
export default function AdminCustomersScreen() {
  const t = useTokens();
  const { orders, blocked, setBlocked } = useOperations();

  const byPhone = new Map<string, { name: string; phone: string; count: number; spent: number }>();
  for (const o of orders) {
    const entry = byPhone.get(o.phone) ?? { name: o.customer, phone: o.phone, count: 0, spent: 0 };
    entry.count += 1;
    if (o.status === 'Delivered') entry.spent += orderTotal(o);
    byPhone.set(o.phone, entry);
  }
  const customers = [...byPhone.values()];

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <AppBar title="Customers" />
      <ScrollView contentContainerStyle={styles.content}>
        {customers.map((c) => {
          const isBlocked = blocked[c.phone] ?? false;
          return (
            <Card key={c.phone} style={styles.card}>
              <Row>
                <View style={styles.grow}>
                  <Txt variant="label">{c.name}</Txt>
                  <Txt variant="caption" tone="muted">
                    {c.phone} · {c.count} orders · {rs(c.spent)} delivered
                  </Txt>
                </View>
                {isBlocked ? <Pill label="Blocked" tone="danger" /> : null}
              </Row>
              <Row>
                <Txt variant="small">Block new orders</Txt>
                <Switch
                  value={isBlocked}
                  onValueChange={(on) => setBlocked(c.phone, on)}
                  trackColor={{ false: t.backgroundSelected, true: t.danger }}
                  thumbColor={t.backgroundElement}
                />
              </Row>
            </Card>
          );
        })}
        {customers.length === 0 ? <Txt variant="small" tone="muted">No customers yet.</Txt> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { gap: 8 },
  grow: { flex: 1 },
});

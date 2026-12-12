import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBar, Card, Row, Txt, useTokens } from '@/components/ui/kit';
import { rs } from '@/lib/format';
import { orderTotal, useOperations } from '@/lib/operations';

// Sales, delivery and stock changes for this session. Export to Excel or PDF comes with the database step.
export default function AdminReportsScreen() {
  const t = useTokens();
  const { orders, log } = useOperations();

  const delivered = orders.filter((o) => o.status === 'Delivered');
  const sales = delivered.reduce((sum, o) => sum + orderTotal(o), 0);
  const onlineSales = delivered.filter((o) => o.paidOnline).reduce((sum, o) => sum + orderTotal(o), 0);
  const cancelled = orders.filter((o) => o.status === 'Cancelled').length;
  const failed = orders.filter((o) => o.status === 'Failed').length;
  const missing = orders.filter((o) => o.items.some((i) => i.missing)).length;
  const deliveredRate = orders.length ? Math.round((delivered.length / orders.length) * 100) : 0;

  const byProduct = new Map<string, number>();
  for (const o of delivered) {
    for (const item of o.items) byProduct.set(item.name, (byProduct.get(item.name) ?? 0) + item.qty * item.price);
  }
  const top = [...byProduct.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const rows: [string, string][] = [
    ['Sales (delivered)', rs(sales)],
    ['Paid online', rs(onlineSales)],
    ['Orders', String(orders.length)],
    ['Delivered', `${delivered.length} (${deliveredRate}%)`],
    ['Cancelled', String(cancelled)],
    ['Failed deliveries', String(failed)],
    ['Orders with missing items', String(missing)],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <AppBar title="Reports" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Txt variant="label">Summary</Txt>
          {rows.map(([label, value]) => (
            <Row key={label}>
              <Txt variant="small" tone="muted">
                {label}
              </Txt>
              <Txt variant="label">{value}</Txt>
            </Row>
          ))}
        </Card>

        <Card style={styles.card}>
          <Txt variant="label">Top products by sales</Txt>
          {top.length === 0 ? <Txt variant="small" tone="muted">No delivered orders yet.</Txt> : null}
          {top.map(([name, amount]) => (
            <Row key={name}>
              <Txt variant="small" style={styles.grow}>
                {name}
              </Txt>
              <Txt variant="label">{rs(amount)}</Txt>
            </Row>
          ))}
        </Card>

        <Card style={styles.card}>
          <Txt variant="label">Stock changes</Txt>
          {log.length === 0 ? <Txt variant="small" tone="muted">No stock changes yet.</Txt> : null}
          {log.slice(0, 20).map((entry) => {
            const change = entry.after - entry.before;
            return (
              <View key={entry.id} style={styles.logRow}>
                <Row>
                  <Txt variant="small" style={styles.grow}>
                    {entry.productName}
                  </Txt>
                  <Txt variant="label" tone={change < 0 ? 'danger' : 'primary'}>
                    {change > 0 ? `+${change}` : `${change}`}
                  </Txt>
                </Row>
                <Txt variant="caption" tone="muted">
                  {entry.before} to {entry.after} · {entry.reason} · {entry.at}
                </Txt>
              </View>
            );
          })}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { gap: 8 },
  grow: { flex: 1 },
  logRow: { gap: 2, paddingVertical: 4 },
});

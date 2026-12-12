import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button, Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { products } from '@/data/mock';
import { groupDigits } from '@/lib/format';
import { LOW_STOCK, orderTotal, useOperations, type OrderStatus } from '@/lib/operations';
import { useSession } from '@/lib/session';

// Admin overview. Staff and admin use the same sign-in for now; roles are added with the database step.
export default function AdminScreen() {
  const router = useRouter();
  const t = useTokens();
  const { signOut } = useSession();
  const { orders, stock, log, reschedule } = useOperations();

  const statuses: OrderStatus[] = ['New', 'Packed', 'Out for delivery', 'Delivered', 'Failed'];
  const byStatus = statuses.map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length }));
  const cashToCollect = orders
    .filter((o) => !o.paidOnline && (o.status === 'Packed' || o.status === 'Out for delivery'))
    .reduce((sum, o) => sum + orderTotal(o), 0);
  const revenueToday = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + orderTotal(o), 0);
  const low = products.filter((p) => (stock[p.id] ?? 0) <= LOW_STOCK);
  const missing = orders.filter((o) => o.items.some((i) => i.missing));
  const failed = orders.filter((o) => o.status === 'Failed');

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Row>
        <Txt variant="h1">Admin</Txt>
        <Button label="Sign out" variant="danger" style={styles.signOut} onPress={signOut} />
      </Row>

      <Card style={styles.gap}>
        <Txt variant="label">Today</Txt>
        <View style={styles.grid}>
          {byStatus.map((item) => (
            <View key={item.status} style={[styles.tile, { borderColor: t.border }]}>
              <Txt variant="h2">{item.count}</Txt>
              <Txt variant="caption" tone="muted">
                {item.status}
              </Txt>
            </View>
          ))}
        </View>
        <Txt variant="small" tone="muted">
          Cash to collect Rs. {groupDigits(cashToCollect)} · Delivered Rs. {groupDigits(revenueToday)}
        </Txt>
      </Card>

      <Card style={styles.gap}>
        <Row>
          <Txt variant="label">Low stock</Txt>
          <Pill label={`${low.length}`} tone={low.length ? 'warning' : 'neutral'} />
        </Row>
        {low.length === 0 ? <Txt variant="small" tone="muted">Everything is above {LOW_STOCK}.</Txt> : null}
        {low.map((p) => (
          <Row key={p.id}>
            <View style={styles.grow}>
              <Txt variant="small">{p.name}</Txt>
              <Txt variant="caption" tone="muted">
                {stock[p.id] ?? 0} left
              </Txt>
            </View>
            <Button
              label="Adjust"
              variant="secondary"
              style={styles.small}
              onPress={() => router.push({ pathname: '/stock/[id]', params: { id: p.id } })}
            />
          </Row>
        ))}
      </Card>

      <Card style={styles.gap}>
        <Row>
          <Txt variant="label">Missing items</Txt>
          <Pill label={`${missing.length}`} tone={missing.length ? 'danger' : 'neutral'} />
        </Row>
        {missing.length === 0 ? <Txt variant="small" tone="muted">No missing items reported.</Txt> : null}
        {missing.map((o) => (
          <Txt key={o.no} variant="small">
            {o.no}: {o.items.filter((i) => i.missing).map((i) => i.name).join(', ')}
          </Txt>
        ))}
      </Card>

      <Card style={styles.gap}>
        <Row>
          <Txt variant="label">Failed deliveries</Txt>
          <Pill label={`${failed.length}`} tone={failed.length ? 'danger' : 'neutral'} />
        </Row>
        {failed.length === 0 ? <Txt variant="small" tone="muted">No failed deliveries.</Txt> : null}
        {failed.map((o) => (
          <Row key={o.no}>
            <View style={styles.grow}>
              <Txt variant="small">{o.no}</Txt>
              <Txt variant="caption" tone="muted">
                {o.failReason}
              </Txt>
            </View>
            <Button label="Reschedule" variant="secondary" style={styles.small} onPress={() => reschedule(o.no)} />
          </Row>
        ))}
      </Card>

      <Card style={styles.gap}>
        <Txt variant="label">Stock log</Txt>
        {log.length === 0 ? (
          <Txt variant="small" tone="muted">
            No stock changes yet. Orders and adjustments appear here.
          </Txt>
        ) : null}
        {log.slice(0, 12).map((entry) => (
          <View key={entry.id} style={styles.logRow}>
            <Txt variant="small">
              {entry.productName}: {entry.before} to {entry.after}
            </Txt>
            <Txt variant="caption" tone="muted">
              {entry.at} · {entry.reason}
              {entry.note ? ` · ${entry.note}` : ''}
            </Txt>
          </View>
        ))}
      </Card>

      <Pressable accessibilityRole="button" onPress={() => router.push('/admin/products')}>
        <Card>
          <Row>
            <Txt variant="label">Products and prices</Txt>
            <Txt variant="label" tone="primary">
              Open
            </Txt>
          </Row>
        </Card>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 12 },
  signOut: { minHeight: 36, paddingHorizontal: 8, borderWidth: 0 },
  gap: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '31%', borderWidth: 1, borderRadius: 10, padding: 10, gap: 2 },
  grow: { flex: 1 },
  small: { minHeight: 34, paddingHorizontal: 10 },
  logRow: { gap: 2, paddingVertical: 4 },
});

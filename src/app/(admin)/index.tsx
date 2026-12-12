import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button, Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { products } from '@/data/mock';
import { groupDigits } from '@/lib/format';
import { EXPIRY_WARNING_DAYS, LOW_STOCK, orderTotal, useOperations, type OrderStatus } from '@/lib/operations';

// Admin overview. Only the admin sign-in can open this area.
export default function AdminScreen() {
  const router = useRouter();
  const t = useTokens();
  const { orders, stock, log, reschedule, expiry, festival, setFestival, bulkRequests } = useOperations();
  const today = Date.now();
  const expiring = products.filter((p) => {
    const date = expiry[p.id];
    if (!date) return false;
    const days = (new Date(date).getTime() - today) / 86400000;
    return days <= EXPIRY_WARNING_DAYS;
  });

  const statuses: OrderStatus[] = ['New', 'Packed', 'Out for delivery', 'Delivered', 'Failed', 'Cancelled'];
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
        <Button label="Settings" variant="secondary" style={styles.signOut} onPress={() => router.push('/settings')} />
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

      <Card style={styles.gap}>
        <Row>
          <Txt variant="label">Expiring soon</Txt>
          <Pill label={`${expiring.length}`} tone={expiring.length ? 'warning' : 'neutral'} />
        </Row>
        {expiring.length === 0 ? (
          <Txt variant="small" tone="muted">
            Nothing expires within {EXPIRY_WARNING_DAYS} days.
          </Txt>
        ) : null}
        {expiring.map((p) => (
          <Txt key={p.id} variant="small">
            {p.name}: {expiry[p.id]}
          </Txt>
        ))}
      </Card>

      <Card style={styles.gap}>
        <Row>
          <View style={styles.grow}>
            <Txt variant="label">Festival banner on the home screen</Txt>
            <Txt variant="caption" tone="muted">
              {bulkRequests.length} bulk or event requests waiting
            </Txt>
          </View>
          <Switch
            value={festival}
            onValueChange={setFestival}
            trackColor={{ false: t.backgroundSelected, true: t.primary }}
            thumbColor={t.backgroundElement}
          />
        </Row>
      </Card>

      <Card style={styles.gap}>
        <Txt variant="label">Manage</Txt>
        {[
          ['Orders', '/orders'],
          ['Customers', '/customers'],
          ['Coupons', '/coupons'],
          ['Purchases', '/purchases'],
          ['Reports', '/reports'],
          ['Products and prices', '/products'],
        ].map(([label, path]) => (
          <Pressable key={path} accessibilityRole="button" onPress={() => router.push(path as never)}>
            <Row>
              <Txt variant="small">{label}</Txt>
              <Txt variant="label" tone="primary">
                Open
              </Txt>
            </Row>
          </Pressable>
        ))}
      </Card>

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

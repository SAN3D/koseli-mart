import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { useOperations } from '@/lib/operations';

// Everything that is not a daily task, grouped the way a store owner looks for it.
export default function MoreScreen() {
  const router = useRouter();
  const t = useTokens();
  const { festival, setFestival, bulkRequests } = useOperations();
  const go = (path: string) => router.push(path as never);

  const link = (label: string, path: string, count?: number) => (
    <Pressable key={path} accessibilityRole="button" onPress={() => go(path)} style={styles.row}>
      <Row>
        <Txt variant="small" style={styles.grow}>
          {label}
        </Txt>
        {count !== undefined ? <Pill label={String(count)} tone={count > 0 ? 'primary' : 'neutral'} /> : null}
        <Txt variant="body" tone="muted">
          ›
        </Txt>
      </Row>
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Txt variant="h1">More</Txt>

      <Txt variant="caption" tone="muted">
        SALES AND CUSTOMERS
      </Txt>
      <Card style={styles.group}>
        {link('Reports', '/reports')}
        {link('Customers', '/customers')}
      </Card>

      <Txt variant="caption" tone="muted">
        STOCK AND BUYING
      </Txt>
      <Card style={styles.group}>
        {link('Purchases from suppliers', '/purchases')}
        {link('Coupons', '/coupons')}
      </Card>

      <Txt variant="caption" tone="muted">
        REQUESTS
      </Txt>
      <Card style={styles.group}>{link('Bulk and event requests', '/bulk', bulkRequests.length)}</Card>

      <Txt variant="caption" tone="muted">
        STORE
      </Txt>
      <Card style={styles.group}>
        <Row>
          <View style={styles.grow}>
            <Txt variant="small">Festival banner on the home screen</Txt>
            <Txt variant="caption" tone="muted">
              Shown to all customers while it is on
            </Txt>
          </View>
          <Switch
            value={festival}
            onValueChange={setFestival}
            trackColor={{ false: t.backgroundSelected, true: t.primary }}
            thumbColor={t.backgroundElement}
          />
        </Row>
        {link('Settings', '/settings')}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 8 },
  group: { gap: 4 },
  row: { paddingVertical: 8 },
  grow: { flex: 1 },
});

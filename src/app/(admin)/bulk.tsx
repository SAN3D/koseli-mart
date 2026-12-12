import { ScrollView, StyleSheet, View } from 'react-native';

import { AppBar, Card, Txt, useTokens } from '@/components/ui/kit';
import { useOperations } from '@/lib/operations';

// Requests from families, offices and events. Call the customer to confirm the price and time.
export default function BulkRequestsScreen() {
  const t = useTokens();
  const { bulkRequests } = useOperations();

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <AppBar title="Bulk and event requests" />
      <ScrollView contentContainerStyle={styles.content}>
        {bulkRequests.length === 0 ? <Txt variant="small" tone="muted">No requests yet.</Txt> : null}
        {bulkRequests.map((r) => (
          <Card key={r.id} style={styles.card}>
            <Txt variant="label">
              {r.name} · {r.phone}
            </Txt>
            <Txt variant="small">{r.detail}</Txt>
            <Txt variant="caption" tone="muted">
              {r.neededBy ? `Needed by ${r.neededBy} · ` : ''}Sent {r.date}
            </Txt>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  card: { gap: 6 },
});

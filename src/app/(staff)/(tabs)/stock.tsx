import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button, Card, Pill, Row, Txt, useTokens } from '@/components/ui/kit';
import { products } from '@/data/mock';
import { rs } from '@/lib/format';
import { LOW_STOCK, useOperations } from '@/lib/operations';
import { useSession } from '@/lib/session';

export default function StaffStockScreen() {
  const router = useRouter();
  const t = useTokens();
  const { signOut } = useSession();
  const { stock, prices } = useOperations();

  const low = products.filter((p) => (stock[p.id] ?? 0) <= LOW_STOCK);

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Row>
        <Txt variant="h1">Stock</Txt>
        <Button label="Sign out" variant="danger" style={styles.signOut} onPress={signOut} />
      </Row>

      {low.length > 0 ? (
        <Card style={[styles.alert, { borderColor: '#E8A317', backgroundColor: '#FFF4DC' }]}>
          <Txt variant="label">Low stock alert</Txt>
          <Txt variant="small">
            {low.length} {low.length === 1 ? 'product is' : 'products are'} at {LOW_STOCK} or fewer:{' '}
            {low.map((p) => p.name).join(', ')}
          </Txt>
        </Card>
      ) : null}

      {products.map((product) => {
        const count = stock[product.id] ?? 0;
        return (
          <Card key={product.id}>
            <Row>
              <View style={styles.info}>
                <Txt variant="label">{product.name}</Txt>
                <Txt variant="caption" tone="muted">
                  {count} left · {rs(prices[product.id] ?? product.price)}
                </Txt>
              </View>
              {count <= LOW_STOCK ? <Pill label="Low" tone="warning" /> : null}
              <Button
                label="Adjust"
                variant="secondary"
                style={styles.adjust}
                onPress={() => router.push({ pathname: '/stock/[id]', params: { id: product.id } })}
              />
            </Row>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 12 },
  signOut: { minHeight: 36, paddingHorizontal: 8, borderWidth: 0 },
  alert: { gap: 4, borderWidth: 1 },
  info: { flex: 1, gap: 2 },
  adjust: { minHeight: 36, paddingHorizontal: 12 },
});

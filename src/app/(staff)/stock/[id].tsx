import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppBar, BottomBar, Button, Card, Field, RadioRow, Row, Screen, Stepper, Txt } from '@/components/ui/kit';
import { findProduct } from '@/data/mock';
import { rs } from '@/lib/format';
import { adjustReasons, useOperations } from '@/lib/operations';

export default function AdjustStockScreen() {
  const router = useRouter();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const product = findProduct(id);
  const { stock, adjustStock } = useOperations();
  const [count, setCount] = useState(stock[id] ?? product?.stock ?? 0);
  const [reason, setReason] = useState(adjustReasons[0]);
  const [note, setNote] = useState('');

  if (!product) {
    return (
      <Screen>
        <AppBar title="Adjust stock" />
        <Txt variant="body">This product was not found.</Txt>
      </Screen>
    );
  }

  return (
    <View style={styles.fill}>
      <Screen scroll>
        <AppBar title="Adjust stock" />

        <Card>
          <Txt variant="label">{product.name}</Txt>
          <Txt variant="small" tone="muted">
            {stock[id] ?? product.stock} left now · {rs(product.price)}
          </Txt>
        </Card>

        <Row>
          <Txt variant="label">New count</Txt>
          <Stepper value={count} onChange={setCount} min={0} max={9999} />
        </Row>

        <Txt variant="label">Reason</Txt>
        {adjustReasons.map((item) => (
          <RadioRow key={item} label={item} selected={reason === item} onPress={() => setReason(item)} />
        ))}

        <Field label="Note (optional)" value={note} onChangeText={setNote} placeholder="Shelf, batch, or anything else" />
      </Screen>

      <BottomBar>
        <Button
          label="Save stock"
          onPress={() => {
            adjustStock(id, count, reason, note);
            router.back();
          }}
        />
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

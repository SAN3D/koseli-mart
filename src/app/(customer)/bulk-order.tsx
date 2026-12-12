import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppBar, Banner, Button, Field, Screen, Txt } from '@/components/ui/kit';
import { useOperations } from '@/lib/operations';
import { useProfile } from '@/lib/profile';

// Bulk or event orders (families, functions, offices). The store calls back to confirm before anything is prepared.
export default function BulkOrderScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { addBulkRequest } = useOperations();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [detail, setDetail] = useState('');
  const [neededBy, setNeededBy] = useState('');
  const [sent, setSent] = useState(false);
  const valid = name.trim() !== '' && phone.trim().length >= 8 && detail.trim() !== '';

  return (
    <Screen scroll>
      <AppBar title="Bulk or event order" />
      <Txt variant="small" tone="muted">
        For family functions, offices or large quantities. Tell us what you need and roughly when. The store will call you to confirm the price and time.
      </Txt>

      {sent ? (
        <Banner title="Request sent">We will call you to confirm your order.</Banner>
      ) : (
        <>
          <Field label="Your name" value={name} onChangeText={setName} />
          <Field label="Mobile number" prefix="+977" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          <Field
            label="What you need and how much"
            placeholder="e.g. 20 kg rice, 10 kg potatoes, 30 eggs"
            multiline
            value={detail}
            onChangeText={setDetail}
          />
          <Field label="Needed by (optional)" placeholder="e.g. Saturday morning" value={neededBy} onChangeText={setNeededBy} />
          <Button
            label="Send request"
            disabled={!valid}
            onPress={() => {
              addBulkRequest({ name: name.trim(), phone: `+977 ${phone.trim()}`, detail: detail.trim(), neededBy: neededBy.trim() });
              setSent(true);
            }}
          />
        </>
      )}

      <View style={styles.gap}>
        <Button label="Back to account" variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: 8 },
});

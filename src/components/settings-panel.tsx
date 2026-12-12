// Settings shared by the staff and admin screens: language, appearance, alerts, help and sign out.
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Segmented, Txt, useTokens } from '@/components/ui/kit';
import { useAppearance } from '@/lib/appearance';
import { useLanguage, type Lang } from '@/lib/language';
import { useSession } from '@/lib/session';

type OnOff = 'on' | 'off';

// The store's main line. The client gives the real number; this one is a placeholder.
const STORE_PHONE = '+977 01-XXXXXXX';

export function SettingsPanel({ title }: { title: string }) {
  const t = useTokens();
  const { t: tr, lang, setLang } = useLanguage();
  const { mode, setMode } = useAppearance();
  const { signOut } = useSession();
  const [newOrders, setNewOrders] = useState<OnOff>('on');
  const [lowStock, setLowStock] = useState<OnOff>('on');
  const [deliveries, setDeliveries] = useState<OnOff>('on');

  // Label on its own line, with the On/Off control full width underneath so both options fit on a phone.
  const toggle = (label: string, value: OnOff, set: (v: OnOff) => void) => (
    <View key={label} style={styles.toggle}>
      <Txt variant="small">{label}</Txt>
      <Segmented<OnOff>
        value={value}
        options={[
          { label: 'On', value: 'on' },
          { label: 'Off', value: 'off' },
        ]}
        onChange={set}
      />
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Txt variant="h1">{title}</Txt>

      <Card style={styles.section}>
        <Txt variant="label">{tr('account.language')}</Txt>
        <Segmented<Lang>
          value={lang}
          options={[
            { label: 'English', value: 'en' },
            { label: 'नेपाली', value: 'ne' },
          ]}
          onChange={setLang}
        />
      </Card>

      <Card style={styles.section}>
        <Txt variant="label">{tr('account.appearance')}</Txt>
        <Segmented<'light' | 'dark'>
          value={mode}
          options={[
            { label: tr('account.light'), value: 'light' },
            { label: tr('account.dark'), value: 'dark' },
          ]}
          onChange={setMode}
        />
      </Card>

      <Card style={styles.section}>
        <Txt variant="label">Notifications</Txt>
        {toggle('New order alerts', newOrders, setNewOrders)}
        {toggle('Low stock alerts', lowStock, setLowStock)}
        {toggle('Delivery updates', deliveries, setDeliveries)}
        <Txt variant="caption" tone="muted">
          Alerts show inside the app for now. Phone notifications come with the database step.
        </Txt>
      </Card>

      <Card style={styles.section}>
        <Txt variant="label">Help and contact</Txt>
        <Txt variant="small">{tr('Call the store: {phone}', { phone: STORE_PHONE })}</Txt>
        <Txt variant="caption" tone="muted">
          Placeholder number. The client will give the real one.
        </Txt>
      </Card>

      <Card style={styles.section}>
        <Txt variant="label">Version</Txt>
        <Txt variant="small" tone="muted">
          1.0 (interface stage)
        </Txt>
      </Card>

      <View>
        <Button label={tr('account.signOut')} variant="danger" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 12 },
  section: { gap: 10 },
  toggle: { gap: 6 },
});

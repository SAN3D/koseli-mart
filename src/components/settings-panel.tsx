// Settings shared by the staff and admin screens, laid out as in the Settings design:
// language, appearance, notification switches, help and contact, then sign out.
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Button, Card, Segmented, Txt, useTokens } from '@/components/ui/kit';
import { useAppearance } from '@/lib/appearance';
import { useLanguage, type Lang } from '@/lib/language';
import { useSession } from '@/lib/session';

// The store's main line. The client gives the real number; this one is a placeholder.
const STORE_PHONE = '+977 01-XXXXXXX';

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Card style={styles.section}>
      <Txt variant="caption" tone="muted" style={styles.sectionLabel}>
        {label}
      </Txt>
      {children}
    </Card>
  );
}

export function SettingsPanel({ title }: { title: string }) {
  const t = useTokens();
  const { t: tr, lang, setLang } = useLanguage();
  const { mode, setMode } = useAppearance();
  const { signOut } = useSession();
  const [newOrders, setNewOrders] = useState(true);
  const [lowStock, setLowStock] = useState(true);
  const [deliveries, setDeliveries] = useState(true);

  const alertRow = (title: string, detail: string, value: boolean, set: (v: boolean) => void) => (
    <View style={styles.alertRow}>
      <View style={styles.alertText}>
        <Txt variant="label">{title}</Txt>
        <Txt variant="small" tone="muted">
          {detail}
        </Txt>
      </View>
      <Switch
        value={value}
        onValueChange={set}
        trackColor={{ false: t.backgroundSelected, true: t.primary }}
        thumbColor={t.backgroundElement}
      />
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <View>
        <Txt variant="h1">{title}</Txt>
        <Txt variant="small" tone="muted">
          {tr('Preferences for this store app')}
        </Txt>
      </View>

      <Section label={tr('Language')}>
        <Segmented<Lang>
          value={lang}
          options={[
            { label: 'English', value: 'en' },
            { label: 'नेपाली', value: 'ne' },
          ]}
          onChange={setLang}
        />
      </Section>

      <Section label={tr('Appearance')}>
        <Segmented<'light' | 'dark'>
          value={mode}
          options={[
            { label: tr('Light'), value: 'light' },
            { label: tr('Dark'), value: 'dark' },
          ]}
          onChange={setMode}
        />
      </Section>

      <Section label={tr('Notifications')}>
        {alertRow('New orders', tr('When a customer places an order'), newOrders, setNewOrders)}
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        {alertRow('Low stock', tr('When an item falls below its minimum'), lowStock, setLowStock)}
        <View style={[styles.divider, { backgroundColor: t.border }]} />
        {alertRow('Delivery updates', tr('When a delivery changes status'), deliveries, setDeliveries)}
        <Txt variant="caption" tone="muted">
          {tr('Alerts appear inside the app for now. Phone notifications will be added in a later update.')}
        </Txt>
      </Section>

      <Section label={tr('Help and contact')}>
        <View style={styles.phoneRow}>
          <View style={styles.phoneText}>
            <Txt variant="small" tone="muted">
              {tr('Store phone')}
            </Txt>
            <Txt variant="h2">{STORE_PHONE}</Txt>
          </View>
          <Button
            label={tr('Call store')}
            style={styles.callButton}
            onPress={() => Linking.openURL(`tel:${STORE_PHONE.replace(/[^0-9+]/g, '')}`)}
          />
        </View>
      </Section>

      <Button label={tr('Sign out')} variant="danger" onPress={signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 56, paddingBottom: 32, gap: 12 },
  section: { gap: 12 },
  sectionLabel: { letterSpacing: 0.5 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  alertText: { flex: 1, gap: 2 },
  divider: { height: StyleSheet.hairlineWidth },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  phoneText: { flex: 1, gap: 2 },
  callButton: { minHeight: 44, paddingHorizontal: 16 },
});

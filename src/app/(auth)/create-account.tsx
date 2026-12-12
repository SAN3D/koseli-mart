import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppBar, Button, Field, Screen, Txt } from '@/components/ui/kit';
import { composeAddress, useProfile } from '@/lib/profile';
import { isNepaliMobile } from '@/lib/validate';

// Details are collected once here, so the customer never types them again at checkout.
export default function CreateAccountScreen() {
  const router = useRouter();
  const { saveProfile } = useProfile();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [ward, setWard] = useState('');
  const [tole, setTole] = useState('');
  const [house, setHouse] = useState('');
  const [note, setNote] = useState('');
  const valid = name.trim() !== '' && isNepaliMobile(phone) && area.trim() !== '' && ward.trim() !== '' && tole.trim() !== '';

  return (
    <Screen scroll>
      <AppBar title="Create account" />

      <Txt variant="small" tone="muted">
        Enter your details once. We will use them for every order.
      </Txt>

      <Field label="Full name" placeholder="Your name" value={name} onChangeText={setName} />
      <Field
        label="Mobile number"
        prefix="+977"
        placeholder="98XXXXXXXX"
        keyboardType="phone-pad"
        maxLength={10}
        value={phone}
        onChangeText={setPhone}
      />
      <Field label="Municipality and district" placeholder="Kohalpur, Banke" value={area} onChangeText={setArea} />
      <Field
        label="Ward number"
        placeholder="10"
        keyboardType="number-pad"
        value={ward}
        onChangeText={(v) => setWard(v.replace(/[^0-9]/g, ''))}
      />
      <Field label="Tole or street" placeholder="Tole name or street" value={tole} onChangeText={setTole} />
      <Field
        label="House number and landmark (optional)"
        placeholder="House number, near the school"
        multiline
        value={house}
        onChangeText={setHouse}
      />
      <Field
        label="Note for rider (optional)"
        placeholder="Gate colour, floor, etc."
        value={note}
        onChangeText={setNote}
      />

      <Button
        label="Create account and send code"
        disabled={!valid}
        onPress={() => {
          const parts = { house, tole, ward, area };
          saveProfile({
            name: name.trim(),
            phone,
            area: area.trim(),
            ward: ward.trim(),
            tole: tole.trim(),
            house: house.trim(),
            address: composeAddress(parts),
            note: note.trim(),
          });
          router.push({ pathname: '/verify', params: { phone } });
        }}
      />

      <Pressable onPress={() => router.back()} style={styles.center}>
        <Txt variant="small" tone="muted">
          Already have an account?{' '}
        </Txt>
        <Txt variant="label" tone="primary">
          Sign in
        </Txt>
      </Pressable>
      <View />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
});

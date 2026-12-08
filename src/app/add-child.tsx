import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { DateField } from '@/components/DateField';
import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { useShortScreen } from '@/components/useShortScreen';
import { AppText, Button, Chip } from '@/components/ui';
import { dateKey, now } from '@/lib/now';
import { Pal, PALS, type PalName } from '@/pals/Pal';
import { ageInYears, ageLine } from '@/questions/pick';
import { useFamily } from '@/state/FamilyProvider';
import { colors, fonts, space } from '@/theme/theme';

/**
 * 1.3 Add your child (prototype F1-03). 🔒 Name and birthday are saved on
 * this phone only. The birthday sets the question age band.
 */
const ORDER: PalName[] = ['bloop', 'tri', 'squish', 'arch'];

export default function AddChildScreen() {
  const { children, addChild } = useFamily();
  // Tighter spacing on short phones, so the form and its buttons fit without scrolling.
  const short = useShortScreen();
  const taken = useMemo(() => new Set(children.map((c) => c.pal)), [children]);
  const firstFree = ORDER.find((p) => !taken.has(p)) ?? 'bloop';

  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [pal, setPal] = useState<PalName>(firstFree);
  const [saving, setSaving] = useState(false);

  const today = now();
  const maxDate = dateKey(today);
  const minDate = dateKey(new Date(today.getFullYear() - 7, today.getMonth(), today.getDate()));

  const trimmed = name.trim();
  const birthdayOk = /^\d{4}-\d{2}-\d{2}$/.test(birthday) && birthday <= maxDate && birthday >= minDate;
  const formFilled = trimmed.length > 0 && birthdayOk && !taken.has(pal);
  const formEmpty = trimmed.length === 0 && birthday === '';
  const canFinish = formFilled || (formEmpty && children.length > 0);
  const age = birthdayOk ? ageInYears(birthday, today) : null;

  const who = trimmed || null;
  // When Done is grey, say what's missing instead of leaving a silent grey button.
  const missing = canFinish
    ? null
    : !trimmed
      ? birthday
        ? 'Add a name to go on.'
        : 'Add a name and birthday to go on.'
      : !birthday
        ? `Add ${trimmed}’s birthday to go on.`
        : !birthdayOk
          ? 'Change the birthday above to go on.'
          : 'Pick a pal no one has yet to go on.';
  const palQuestion = who ? `Pick ${who}’s pal` : 'Pick a pal';

  const save = async () => {
    setSaving(true);
    try {
      await addChild({ name: trimmed, birthday, pal });
    } finally {
      setSaving(false);
    }
  };

  const addAnother = async () => {
    await save();
    setName('');
    setBirthday('');
    setPal(ORDER.find((p) => p !== pal && !taken.has(p)) ?? 'bloop');
  };

  const done = async () => {
    if (formFilled) await save();
    router.replace('/first-question');
  };

  return (
    <Screen
      footer={
        <>
          {missing && (
            <AppText variant="label" style={styles.missing} accessibilityRole="text">
              {missing}
            </AppText>
          )}
          {/* Done comes first: it's the main way on (asked for 8 Dec; the prototype had it second). */}
          <Button label="Done" onPress={done} disabled={!canFinish || saving} />
          <Button label="+ Add another child" variant="secondary" onPress={addAnother} disabled={!formFilled || saving} style={styles.another} />
        </>
      }>
      <StepHeader step={2} of={2} backTo="/pals" />
      <AppText variant="title" accessibilityRole="header" style={[styles.title, short && styles.titleShort]}>
        Add your child
      </AppText>
      <AppText variant="body" style={styles.sub}>
        {who ? `${who}’s age sets the kind of questions.` : 'Their age sets the kind of questions.'}
      </AppText>

      {children.length > 0 && (
        <View style={styles.added}>
          {children.map((c) => (
            <Chip key={c.id} label={`✓ ${c.name}`} tone="ink" />
          ))}
        </View>
      )}

      <View style={[styles.fields, short && styles.fieldsShort]}>
        <View style={styles.field}>
          <AppText variant="label" style={styles.fieldLabel}>
            Name
          </AppText>
          <TextInput
            value={name}
            onChangeText={setName}
            accessibilityLabel="Name"
            autoCapitalize="words"
            autoComplete="off"
            maxLength={30}
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <AppText variant="label" style={styles.fieldLabel}>
            Birthday
          </AppText>
          <DateField value={birthday} onChange={setBirthday} min={minDate} max={maxDate} accessibilityLabel="Birthday" />
        </View>
        {age !== null && <AppText variant="label">{ageLine(age)}</AppText>}
        {birthday !== '' && !birthdayOk && (
          <AppText variant="label">
            toddler talk is for young children. Pick a birthday after{' '}
            {new Date(`${minDate}T00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}.
          </AppText>
        )}
      </View>

      <AppText variant="label" style={[styles.palLabel, short && styles.palLabelShort]}>
        {palQuestion}
      </AppText>
      <View style={styles.palRow} accessibilityRole="radiogroup" accessibilityLabel={palQuestion}>
        {ORDER.map((p) => {
          const isTaken = taken.has(p);
          const selected = p === pal;
          return (
            <Pressable
              key={p}
              accessibilityRole="radio"
              accessibilityLabel={isTaken ? `${PALS[p].label}, already picked` : PALS[p].label}
              accessibilityState={{ checked: selected, disabled: isTaken }}
              disabled={isTaken}
              onPress={() => setPal(p)}
              style={[styles.palButton, short && styles.palButtonShort, selected && styles.palSelected, isTaken && styles.palTaken]}>
              <Pal name={p} width={short ? 40 : 48} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 26, fontSize: 30, lineHeight: 33 },
  titleShort: { marginTop: 14, fontSize: 26, lineHeight: 29 },
  sub: { marginTop: 8, fontSize: 16, lineHeight: 22 },
  added: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fields: { marginTop: 22, gap: 14 },
  fieldsShort: { marginTop: 14, gap: 10 },
  field: { gap: 6 },
  fieldLabel: { fontFamily: fonts.text800 },
  input: {
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    fontFamily: fonts.text700,
    fontSize: 17,
    color: colors.ink,
  },
  palLabel: { marginTop: 20, fontFamily: fonts.text800 },
  palLabelShort: { marginTop: 12 },
  palRow: { marginTop: space.s, flexDirection: 'row', gap: 10 },
  palButton: {
    flex: 1,
    height: 76,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  palButtonShort: { height: 62 },
  palSelected: { borderWidth: 3, borderColor: colors.ink },
  palTaken: { opacity: 0.35 },
  another: { height: 52 },
  missing: { textAlign: 'center' },
});

import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { Pal } from '@/pals/Pal';
import { colors, radius, space } from '@/theme/theme';

/**
 * Laptop preview: on a wide screen the app is shown inside a phone, with a
 * controls card to pick the phone and its size. On a real phone none of this shows:
 * the app fills the screen. It decides by screen width, not platform, so screens
 * never need to know.
 *
 * Sizes are each phone's screen in points (CSS pixels) = its pixels ÷ pixel density.
 */
type Camera = 'island' | 'hole';
const DEVICES = [
  { id: 'iphone16', name: 'iPhone 16', w: 393, h: 852, camera: 'island' },
  { id: 'iphone17', name: 'iPhone 17', w: 402, h: 874, camera: 'island' },
  { id: 'iphone17promax', name: 'iPhone 17 Pro Max', w: 440, h: 956, camera: 'island' },
  { id: 'pixel9', name: 'Pixel 9', w: 412, h: 923, camera: 'hole' },
  { id: 'galaxys24', name: 'Galaxy S24', w: 360, h: 780, camera: 'hole' },
  { id: 'redminote13', name: 'Redmi Note 13', w: 393, h: 873, camera: 'hole' },
] as const satisfies readonly { id: string; name: string; w: number; h: number; camera: Camera }[];
type Device = (typeof DEVICES)[number];
type DeviceId = Device['id'];
type SizeMode = 'fit' | 'actual';

/** Below this width it's a phone: no frame. */
const FRAME_FROM = 600;
/** From this width there's room for the controls card too. */
const PANEL_FROM = 1000;
const PANEL_WIDTH = 360;
const MARGIN = 48;
/** The phone's dark edge around the screen. */
const BEZEL = 12;
const SCREEN_RADIUS = 48;
/** Room for the side buttons that stick out of the frame. */
const BUTTON_ROOM = 4;
/** Height of the status bar (time, signal, battery) at the top of the screen. */
const STATUS_BAR = { island: 54, hole: 40 } as const;
const HOME_BAR = { island: 34, hole: 16 } as const;

const DEVICE_KEY = 'toddlertalk.previewDevice';
const SIZE_KEY = 'toddlertalk.previewSize';

function load<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const saved = globalThis.localStorage?.getItem(key);
    if (saved && (allowed as readonly string[]).includes(saved)) return saved as T;
  } catch {
    // Storage blocked (private browsing): use the default.
  }
  return fallback;
}

function save(key: string, value: string) {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Not remembered this time; nothing depends on it.
  }
}

export function PhoneFrame({ children }: { children: ReactNode }) {
  const window = useWindowDimensions();
  const [deviceId, setDeviceId] = useState<DeviceId>(() =>
    load(DEVICE_KEY, DEVICES.map((d) => d.id), 'iphone16'),
  );
  const [mode, setMode] = useState<SizeMode>(() => load(SIZE_KEY, ['fit', 'actual'] as const, 'fit'));

  if (window.width < FRAME_FROM) return <>{children}</>;

  const showPanel = window.width >= PANEL_FROM;
  const device: Device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0];

  // Fit: the whole phone shrinks evenly to fit the window, never stretched or cropped.
  // Actual: real size, and the page scrolls if the phone is taller than the window.
  const outerW = device.w + BEZEL * 2 + BUTTON_ROOM * 2;
  const outerH = device.h + BEZEL * 2;
  const roomW = window.width - (showPanel ? PANEL_WIDTH + space.xxl + MARGIN : 0) - MARGIN * 2;
  const roomH = window.height - MARGIN * 2;
  const fitScale = Math.min(1, roomW / outerW, roomH / outerH);
  const scale = mode === 'actual' ? 1 : fitScale;
  const sizeNote =
    scale < 1 ? `Shown at ${Math.round(scale * 100)}% to fit this window` : 'Shown at real size';

  return (
    <View style={styles.backdrop}>
      <ScrollView
        style={[styles.stage, showPanel && { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', width: Math.max(outerW * scale, 0) + MARGIN * 2 }]}
        contentContainerStyle={styles.stageContent}>
        <View style={{ width: outerW * scale, height: outerH * scale }}>
          <View style={[styles.scaled, { width: outerW, height: outerH, transform: [{ scale }] }]}>
            <Phone device={device}>{children}</Phone>
          </View>
        </View>
        {!showPanel && (
          <AppText variant="small" color={colors.white} style={styles.caption}>
            {device.name} · {device.w} × {device.h} · {sizeNote}
          </AppText>
        )}
      </ScrollView>

      {showPanel && (
        <View style={[styles.panel, { maxHeight: window.height - MARGIN * 2 }]}>
          <ScrollView contentContainerStyle={styles.panelContent}>
            <View style={styles.panelHead}>
              <Pal name="tri" width={30} />
              <AppText variant="sheetTitle">Preview</AppText>
            </View>
            <AppText variant="body" color={colors.inkSoft}>
              See toddler talk the way it looks on a phone.
            </AppText>

            <AppText variant="chip" color={colors.inkSoft} style={styles.section}>
              PHONE
            </AppText>
            <View style={styles.tiles} accessibilityRole="radiogroup">
              {DEVICES.map((d) => {
                const selected = d.id === device.id;
                return (
                  <Pressable
                    key={d.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`${d.name}, ${d.w} by ${d.h}`}
                    onPress={() => {
                      setDeviceId(d.id);
                      save(DEVICE_KEY, d.id);
                    }}
                    style={({ pressed }) => [styles.tile, selected && styles.tileSelected, pressed && styles.pressed]}>
                    <PhoneIcon camera={d.camera} selected={selected} />
                    <AppText variant="small" color={selected ? colors.ocean : colors.ink} style={styles.tileName}>
                      {d.name}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <AppText variant="chip" color={colors.inkSoft} style={styles.section}>
              SIZE
            </AppText>
            <View style={styles.segment} accessibilityRole="radiogroup">
              {(
                [
                  ['fit', 'Fit to window'],
                  ['actual', 'Actual size'],
                ] as const
              ).map(([value, label]) => {
                const selected = mode === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => {
                      setMode(value);
                      save(SIZE_KEY, value);
                    }}
                    style={[styles.segmentItem, selected && styles.segmentSelected]}>
                    <AppText variant="label" color={selected ? colors.ink : colors.inkSoft}>
                      {label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
            <AppText variant="small" color={colors.inkSoft} style={styles.sizeNote}>
              {device.w} × {device.h} points. {sizeNote}.
            </AppText>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

/** The phone: frame, side buttons, camera, status bar and home bar around the app. */
function Phone({ device, children }: { device: Device; children: ReactNode }) {
  const isIphone = device.camera === 'island';
  const insets = { top: STATUS_BAR[device.camera], bottom: HOME_BAR[device.camera], left: 0, right: 0 };
  return (
    <View style={styles.phone}>
      {isIphone ? (
        <>
          <SideButton side="left" top={120} length={32} />
          <SideButton side="left" top={176} length={62} />
          <SideButton side="left" top={250} length={62} />
          <SideButton side="right" top={210} length={96} />
        </>
      ) : (
        <>
          <SideButton side="right" top={170} length={96} />
          <SideButton side="right" top={290} length={52} />
        </>
      )}

      <View style={styles.bezel}>
        <View style={[styles.screen, { width: device.w, height: device.h }]}>
          {/* The screens pad themselves below the status bar, as they would on a real phone. */}
          <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>

          <View style={[styles.statusBar, { height: insets.top }]} pointerEvents="none">
            <AppText variant="label">9:41</AppText>
            <View style={styles.statusIcons}>
              <View style={styles.signal}>
                {[4, 6, 8, 10].map((h) => (
                  <View key={h} style={[styles.signalBar, { height: h }]} />
                ))}
              </View>
              <View style={styles.battery}>
                <View style={styles.batteryLevel} />
              </View>
            </View>
          </View>

          {isIphone ? (
            <View style={styles.island} pointerEvents="none" />
          ) : (
            <View style={styles.hole} pointerEvents="none" />
          )}
          {isIphone && <View style={styles.homeBar} pointerEvents="none" />}
        </View>
      </View>
    </View>
  );
}

function SideButton({ side, top, length }: { side: 'left' | 'right'; top: number; length: number }) {
  return <View style={[styles.sideButton, { top, height: length, [side]: 0 }]} />;
}

/** A small phone outline for the device tiles. */
function PhoneIcon({ camera, selected }: { camera: Camera; selected: boolean }) {
  const ink = selected ? colors.ocean : colors.ink;
  return (
    <View style={[styles.icon, { borderColor: ink }]}>
      <View style={[camera === 'island' ? styles.iconIsland : styles.iconHole, { backgroundColor: ink }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xxl,
    backgroundColor: colors.ocean,
  },
  stage: { flex: 1, alignSelf: 'stretch' },
  stageContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: MARGIN,
  },
  scaled: { position: 'absolute', top: 0, left: 0, transformOrigin: 'top left' },
  caption: { marginTop: space.l },

  phone: { flex: 1, paddingHorizontal: BUTTON_ROOM },
  bezel: {
    flex: 1,
    padding: BEZEL,
    borderRadius: SCREEN_RADIUS + BEZEL,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.inkSoft,
  },
  screen: {
    borderRadius: SCREEN_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.sunshine,
  },
  sideButton: {
    position: 'absolute',
    width: BUTTON_ROOM + 2,
    borderRadius: 2,
    backgroundColor: colors.inkSoft,
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xxl + space.s,
  },
  statusIcons: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  signal: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  signalBar: { width: 3, borderRadius: 1, backgroundColor: colors.ink },
  battery: {
    width: 24,
    height: 12,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.ink,
    padding: 1.5,
  },
  batteryLevel: { flex: 1, width: '75%', borderRadius: 2, backgroundColor: colors.ink },
  island: {
    position: 'absolute',
    top: 11,
    alignSelf: 'center',
    width: 120,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  hole: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    width: 12,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  homeBar: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },

  panel: {
    width: PANEL_WIDTH,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  panelContent: { padding: space.xxl + space.xs, gap: space.s },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  section: { marginTop: space.l, letterSpacing: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  tile: {
    width: 96,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    padding: space.s,
    borderRadius: radius.row,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  tileSelected: { borderColor: colors.ocean, backgroundColor: colors.cream },
  tileName: { textAlign: 'center' },
  pressed: { opacity: 0.8 },
  icon: {
    width: 22,
    height: 38,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    paddingTop: 3,
  },
  iconIsland: { width: 8, height: 3, borderRadius: radius.pill },
  iconHole: { width: 3, height: 3, borderRadius: radius.pill },
  segment: {
    flexDirection: 'row',
    padding: space.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.m,
    borderRadius: radius.pill,
  },
  segmentSelected: { backgroundColor: colors.white },
  sizeNote: { marginTop: space.xs },
});

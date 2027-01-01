import * as Haptics from '../hooks/useHaptics';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Toggle } from './Toggle';
import { PrayerKey } from '../prayer/calculation';
import { ThemeColors, tokens } from '../theme/tokens';
import { PrayerIcon } from './PrayerIcon';

type PrayerRowProps = {
  prayer: PrayerKey;
  name: string;
  time: string;
  nextLabel?: string;
  statusOnLabel: string;
  statusOffLabel: string;
  past: boolean;
  enabled: boolean;
  disabled?: boolean;
  last?: boolean;
  onToggle: (value: boolean) => Promise<boolean>;
  themeColors: ThemeColors;
  isRTL: boolean;
  athanLabel: string;
};

export function PrayerRow({
  prayer,
  name,
  time,
  nextLabel,
  statusOnLabel,
  statusOffLabel,
  past,
  enabled,
  disabled,
  last = false,
  onToggle,
  themeColors,
  isRTL,
  athanLabel,
}: PrayerRowProps) {
  const [pendingValue, setPendingValue] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const displayedValue = pendingValue ?? enabled;

  useEffect(() => {
    if (pendingValue === enabled) {
      setPendingValue(null);
    }
  }, [enabled, pendingValue]);

  const toggle = async () => {
    if (isSaving) {
      return;
    }
    const nextValue = !displayedValue;
    setIsSaving(true);
    setPendingValue(nextValue);
    void Haptics.selectionAsync().catch((error: unknown) =>
      console.warn('Unable to play prayer toggle haptic.', error),
    );
    try {
      const saved = await onToggle(nextValue);
      if (!saved) {
        setPendingValue(null);
      }
    } catch (error: unknown) {
      console.error('Unable to update prayer notification from row.', error);
      setPendingValue(null);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.row,
        nextLabel ? styles.nextHighlight : undefined,
        { flexDirection: isRTL ? 'row-reverse' : 'row' },
      ]}
    >
      <View style={styles.iconBox}>
        <PrayerIcon name={prayer} color="#D4AF37" size={18} />
      </View>
      <View style={[styles.prayer, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text
          allowFontScaling
          maxFontSizeMultiplier={1.35}
          numberOfLines={1}
          style={[styles.name, { color: nextLabel ? '#0C4538' : themeColors.text }]}
        >
          {name}
        </Text>
        {nextLabel ? (
          <Text
            allowFontScaling
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
            style={[
              styles.next,
              { color: '#D4AF37', textAlign: isRTL ? 'right' : 'left' },
            ]}
          >
            {nextLabel}
          </Text>
        ) : null}
      </View>
      <View style={styles.timeColumn}>
        <Text
          allowFontScaling
          maxFontSizeMultiplier={1.35}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            styles.time,
            {
              color: past ? themeColors.muted : themeColors.text,
              writingDirection: 'ltr',
            },
          ]}
        >
          {time}
        </Text>
        <Text
          allowFontScaling
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            styles.status,
            { color: displayedValue ? '#0C4538' : themeColors.muted },
          ]}
        >
          {displayedValue ? statusOnLabel : statusOffLabel}
        </Text>
      </View>
      <View style={styles.switchTarget}>
        <Toggle
          value={displayedValue}
          onValueChange={() => void toggle()}
          label={`${athanLabel} ${name}, ${displayedValue ? statusOnLabel : statusOffLabel}`}
          activeColor="#0C4538"
          inactiveColor={themeColors.switchOff}
          surfaceColor={displayedValue ? themeColors.switchOnThumb : themeColors.switchThumb}
          isRTL={isRTL}
          disabled={Boolean(disabled || isSaving)}
        />
      </View>
      {!last ? (
        <View
          pointerEvents="none"
          style={[styles.divider, { backgroundColor: themeColors.line }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'relative',
    width: '100%',
    height: tokens.sizes.prayerRowHeight,
    borderRadius: tokens.sizes.prayerRowRadius,
    paddingHorizontal: tokens.spacing[8],
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  nextHighlight: {
    backgroundColor: '#F4EFE6',
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayer: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: tokens.type.body,
    fontWeight: '700',
    fontFamily: 'Cairo_600SemiBold',
  },
  next: {
    marginTop: 2,
    fontSize: tokens.type.caption - 1,
    fontWeight: '700',
    fontFamily: 'Cairo_500Medium',
  },
  timeColumn: {
    width: tokens.spacing[84],
    alignItems: 'center',
    justifyContent: 'center',
  },
  time: {
    fontSize: tokens.type.body,
    textAlign: 'center',
    fontFamily: 'Cairo_600SemiBold',
  },
  status: {
    marginTop: 2,
    fontSize: tokens.type.caption - 2,
    fontFamily: 'Cairo_500Medium',
    textAlign: 'center',
  },
  switchTarget: {
    width: tokens.sizes.toggleWidth + tokens.sizes.toggleInset,
    height: tokens.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    position: 'absolute',
    bottom: 0,
    left: tokens.spacing[8],
    right: tokens.spacing[8],
    height: StyleSheet.hairlineWidth,
  },
});

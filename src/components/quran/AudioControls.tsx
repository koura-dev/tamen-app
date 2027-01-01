import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { formatNumber } from '../../format';
import type { AppLanguage, QuranReciter } from '../../settings/store';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type AudioControlsProps = {
  isRTL: boolean;
  lang: AppLanguage;
  surahName: string;
  selectedVerse: number;
  verseLabel: string;
  isPlaying: boolean;
  isLoaded: boolean;
  duration: number;
  currentTime: number;
  reciter: QuranReciter;
  reciterLabel: string;
  attribution: string;
  playLabel: string;
  pauseLabel: string;
  reciterLabelText: string;
  reciterOptions: ReadonlyArray<{ id: QuranReciter; label: string }>;
  audioErrorLabel: string;
  error: boolean;
  colors: ThemeColors;
  onToggle: () => void;
  onChangeReciter: (reciter: QuranReciter) => void;
};

export function AudioControls(props: AudioControlsProps) {
  const [expanded, setExpanded] = useState(false);
  const progress =
    props.duration > 0 ? Math.min(1, Math.max(0, props.currentTime / props.duration)) : 0;

  return (
    <View style={[styles.wrap, { backgroundColor: props.colors.surface, borderColor: props.colors.line }]}>
      <View style={[styles.row, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.isPlaying ? props.pauseLabel : props.playLabel}
          accessibilityState={{ disabled: !props.isLoaded }}
          disabled={!props.isLoaded}
          onPress={props.onToggle}
          style={[
            styles.playButton,
            { backgroundColor: props.colors.primary, opacity: props.isLoaded ? 1 : 0.6 },
          ]}
        >
          <Text style={[styles.playLabel, { color: props.colors.onPrimary }]}>
            {props.isPlaying ? 'Ⅱ' : '▶'}
          </Text>
        </Pressable>

        <View style={[styles.infoCol, { alignItems: props.isRTL ? 'flex-end' : 'flex-start' }]}>
          <Text numberOfLines={1} style={[styles.reciterName, { color: props.colors.text }]}>
            {props.reciterLabel}
          </Text>
          <Text numberOfLines={1} style={[styles.subInfo, { color: props.colors.muted }]}>
            {props.surahName} • {props.verseLabel} {formatNumber(props.selectedVerse, props.lang)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.reciterLabelText}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((prev) => !prev)}
          style={[styles.expandBtn, { backgroundColor: props.colors.tint }]}
        >
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d={expanded ? 'M6 9L12 15L18 9' : 'M18 15L12 9L6 15'}
              stroke={props.colors.primary}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>

      {expanded ? (
        <View style={styles.expandedSection}>
          <Text style={[styles.caption, { color: props.colors.muted, textAlign: props.isRTL ? 'right' : 'left' }]}>
            {props.reciterLabelText}
          </Text>
          <View style={styles.options}>
            {props.reciterOptions.map((option) => (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityState={{ selected: props.reciter === option.id }}
                onPress={() => props.onChangeReciter(option.id)}
                style={[
                  styles.option,
                  { backgroundColor: props.reciter === option.id ? props.colors.tint : 'transparent' },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.optionText,
                    { color: props.reciter === option.id ? props.colors.primary : props.colors.text },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {props.error ? (
            <Text style={[styles.error, { color: props.colors.muted }]}>{props.audioErrorLabel}</Text>
          ) : null}
          <Text style={[styles.attribution, { color: props.colors.muted }]}>{props.attribution}</Text>
        </View>
      ) : null}

      <View style={[styles.progressTrack, { backgroundColor: props.colors.line }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: props.colors.primary,
              width: `${Math.round(progress * 100)}%`,
              alignSelf: props.isRTL ? 'flex-end' : 'flex-start',
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: tokens.spacing[16],
    marginBottom: tokens.spacing[8],
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: tokens.spacing[14],
    paddingTop: tokens.spacing[12],
    paddingBottom: tokens.spacing[10],
    gap: tokens.spacing[10],
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playLabel: {
    fontSize: 16,
    fontWeight: tokens.type.weight.semibold,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  reciterName: {
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  subInfo: {
    fontSize: tokens.type.caption,
  },
  expandBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedSection: {
    gap: tokens.spacing[8],
    paddingTop: tokens.spacing[4],
  },
  caption: {
    fontSize: tokens.type.caption,
    fontWeight: tokens.type.weight.medium,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing[8],
  },
  option: {
    width: '48%',
    minHeight: 36,
    borderRadius: tokens.radii.medium,
    paddingHorizontal: tokens.spacing[8],
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: tokens.type.caption,
    fontWeight: tokens.type.weight.medium,
    textAlign: 'center',
  },
  error: {
    fontSize: tokens.type.caption,
    textAlign: 'center',
  },
  attribution: {
    fontSize: tokens.type.caption,
    textAlign: 'center',
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});

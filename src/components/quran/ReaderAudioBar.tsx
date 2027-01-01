import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type ReaderAudioBarProps = {
  isRTL: boolean;
  isPlaying: boolean;
  isLoaded: boolean;
  reciterLabel: string;
  currentTime: number;
  duration: number;
  playLabel: string;
  pauseLabel: string;
  previousVerseLabel: string;
  nextVerseLabel: string;
  reciterLabelText: string;
  colors: ThemeColors;
  onToggle: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onOpenReciter: () => void;
};

export function ReaderAudioBar(props: ReaderAudioBarProps) {
  const progress = props.duration > 0
    ? Math.max(0, Math.min(1, props.currentTime / props.duration))
    : 0;

  return (
    <View style={[styles.bar, { backgroundColor: props.colors.headerPrimary }]}>
      <View style={[styles.progressTrack, { backgroundColor: props.colors.line }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: props.colors.gold }]} />
      </View>
      <View style={[styles.row, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.previousVerseLabel}
          onPress={props.onPrevious}
          style={styles.iconButton}
        >
          <Text style={[styles.skip, { color: props.colors.headerText }]}>‹</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.isPlaying ? props.pauseLabel : props.playLabel}
          accessibilityState={{ disabled: !props.isLoaded }}
          disabled={!props.isLoaded}
          onPress={props.onToggle}
          style={[styles.playButton, { backgroundColor: props.colors.gold }]}
        >
          <Text style={[styles.playSymbol, { color: props.colors.headerPrimary }]}>
            {props.isPlaying ? 'Ⅱ' : '▶'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.nextVerseLabel}
          onPress={props.onNext}
          style={styles.iconButton}
        >
          <Text style={[styles.skip, { color: props.colors.headerText }]}>›</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.reciterLabelText}
          onPress={props.onOpenReciter}
          style={[styles.reciter, { alignItems: props.isRTL ? 'flex-end' : 'flex-start' }]}
        >
          <Text numberOfLines={0} style={[styles.reciterName, { color: props.colors.headerText }]}>
            {props.reciterLabel}
          </Text>
          <Text style={[styles.reciterHint, { color: props.colors.muted }]}>⌄</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: tokens.quran.readerAudioBarHeight, paddingHorizontal: tokens.spacing[12], paddingBottom: tokens.spacing[8] },
  progressTrack: { height: 2, width: '100%', overflow: 'hidden' },
  progressFill: { height: '100%' },
  row: { minHeight: tokens.quran.readerAudioBarHeight - 10, alignItems: 'center', justifyContent: 'center', gap: tokens.spacing[8] },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  skip: { fontSize: 30, lineHeight: 34, fontFamily: tokens.quran.fonts.arabic },
  playButton: { width: 48, height: 48, borderRadius: tokens.radii.pill, alignItems: 'center', justifyContent: 'center' },
  playSymbol: { fontSize: 18, fontWeight: tokens.type.weight.semibold },
  reciter: { flex: 1, minWidth: 0, paddingHorizontal: tokens.spacing[8] },
  reciterName: { fontFamily: tokens.typography.label.fontFamily, fontSize: tokens.type.caption, fontWeight: tokens.type.weight.medium, flexShrink: 1, flexWrap: 'wrap' },
  reciterHint: { fontSize: 12, lineHeight: 14 },
});

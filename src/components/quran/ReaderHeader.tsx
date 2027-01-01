import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type ReaderHeaderProps = {
  isRTL: boolean;
  isSelectedBookmarked: boolean;
  bookmarkLoaded: boolean;
  backLabel: string;
  bookmarkLabel: string;
  removeBookmarkLabel: string;
  colors: ThemeColors;
  onBack: () => void;
  onToggleBookmark: () => void;
};

export function ReaderHeader(props: ReaderHeaderProps) {
  return (
    <View style={[styles.header, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={props.backLabel} onPress={props.onBack} style={[styles.iconBtn, { backgroundColor: props.colors.tint }]}>
        <Text style={[styles.backText, { color: props.colors.primary }]}>{props.isRTL ? '›' : '‹'}</Text>
      </Pressable>
      <View style={styles.headerSpacer} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={props.isSelectedBookmarked ? props.removeBookmarkLabel : props.bookmarkLabel}
        accessibilityState={{ disabled: !props.bookmarkLoaded }}
        disabled={!props.bookmarkLoaded}
        onPress={props.onToggleBookmark}
        style={[styles.iconBtn, { backgroundColor: props.isSelectedBookmarked ? props.colors.gold : props.colors.tint }]}
      >
        <BookmarkIcon color={props.isSelectedBookmarked ? props.colors.text : props.colors.goldText} filled={props.isSelectedBookmarked} />
      </Pressable>
    </View>
  );
}

function BookmarkIcon({ color, filled }: { color: string; filled: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21V4Z" fill={filled ? color : 'none'} stroke={color} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: tokens.quran.headerMinHeight, alignItems: 'center', paddingHorizontal: tokens.spacing[16], paddingVertical: tokens.spacing[8], gap: tokens.spacing[8] },
  iconBtn: { width: tokens.sizes.touchTarget, height: tokens.sizes.touchTarget, borderRadius: tokens.radii.medium, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: tokens.type.title, lineHeight: tokens.quran.backLineHeight },
  headerSpacer: { flex: 1 },
});

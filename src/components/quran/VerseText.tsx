import { StyleSheet, Text } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type VerseTextProps = {
  text: string;
  marker: string;
  fontSize: number;
  isSelected: boolean;
  highlightBackgroundColor: string;
  colors: ThemeColors;
  onPress: () => void;
};

export function VerseText(props: VerseTextProps) {
  return (
    <Text
      onPress={props.onPress}
      style={[styles.verseInline, {
        fontSize: props.fontSize,
        lineHeight: props.fontSize * 2,
        color: props.colors.text,
        writingDirection: 'rtl',
        backgroundColor: props.isSelected ? props.highlightBackgroundColor : 'transparent',
        borderRadius: props.isSelected ? tokens.radii.medium : 0,
      }]}
    >
      {props.text}{' '}
      <Text style={[styles.marker, {
        color: props.colors.goldText,
        backgroundColor: props.isSelected ? props.highlightBackgroundColor : 'transparent',
        borderRadius: props.isSelected ? tokens.radii.medium : 0,
      }]}>{props.marker}{' '}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  verseInline: { fontFamily: tokens.quran.fonts.quran },
  marker: { fontSize: tokens.quran.markerFontSize, fontFamily: tokens.quran.fonts.quran },
});

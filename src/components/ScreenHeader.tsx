import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tokens, ThemeColors } from '../theme/tokens';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  isRTL: boolean;
  colors: ThemeColors;
  onBack: () => void;
  rightAction?: React.ReactNode;
};

export function ScreenHeader({
  title,
  subtitle,
  isRTL,
  colors,
  onBack,
  rightAction,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      <View style={[styles.leftGroup, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="رجوع"
          onPress={onBack}
          style={[styles.backBtn, { backgroundColor: colors.tint }]}
        >
          <Text style={[styles.backText, { color: colors.primary }]}>
            {isRTL ? '›' : '‹'}
          </Text>
        </Pressable>
        <View style={[styles.titleBlock, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
          <Text style={[styles.title, { color: colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? <View>{rightAction}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing[20],
    marginTop: tokens.spacing[12],
    marginBottom: tokens.spacing[16],
    gap: tokens.spacing[12],
  },
  leftGroup: {
    flex: 1,
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  backBtn: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: tokens.type.title,
    fontWeight: '600',
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 26,
    fontFamily: tokens.typography.title.fontFamily,
    fontWeight: tokens.type.weight.semibold,
  },
  subtitle: {
    fontSize: tokens.type.caption,
    fontFamily: tokens.typography.caption.fontFamily,
  },
});

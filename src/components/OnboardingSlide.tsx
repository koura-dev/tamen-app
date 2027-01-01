import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { Dots } from './Dots';
import { Icon, IllustrationIconName } from './Icon';
import { ThemeColors, tokens } from '../theme/tokens';

type OnboardingSlideProps = {
  icon: IllustrationIconName;
  title: string;
  description: string;
  activeIndex: number;
  total: number;
  isLast: boolean;
  isArabic: boolean;
  isRTL: boolean;
  reduceMotion: boolean;
  skipLabel: string;
  nextLabel: string;
  startLabel: string;
  onSkip: () => void;
  onNext: () => void;
  theme: {
    colors: ThemeColors;
    dark: boolean;
  };
};

export function OnboardingSlide({
  icon,
  title,
  description,
  activeIndex,
  total,
  isLast,
  isArabic,
  isRTL,
  reduceMotion,
  skipLabel,
  nextLabel,
  startLabel,
  onSkip,
  onNext,
  theme,
}: OnboardingSlideProps) {
  const shadow = theme.dark ? tokens.shadows.dark : tokens.shadows.light;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View style={styles.topRow}>
        {isLast ? (
          <View
            style={styles.skipPlaceholder}
            importantForAccessibility="no"
            accessibilityElementsHidden
          />
        ) : (
          <Button
            label={skipLabel}
            onPress={onSkip}
            variant="ghost"
            themeColors={theme.colors}
            accessibilityLabel={skipLabel}
            fontFamily={isArabic ? undefined : 'Inter_500Medium'}
            style={styles.skipEnd}
          />
        )}
      </View>
      <View style={styles.content}>
        <View style={[styles.illustration, { backgroundColor: theme.colors.tint }]}>
          <View
            style={[
              styles.iconSurface,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.gold,
                shadowColor: shadow.color,
                shadowOpacity: shadow.opacity,
                shadowRadius: shadow.radius,
                shadowOffset: tokens.shadows.offset,
                elevation: shadow.elevation,
              },
            ]}
          >
            <Icon
              name={icon}
              color={theme.colors.primary}
              accentColor={theme.colors.gold}
            />
          </View>
        </View>
        <View style={styles.copy}>
          <Text
            allowFontScaling
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontFamily: isArabic ? undefined : 'IBMPlexSansArabic_600SemiBold',
              },
            ]}
          >
            {title}
          </Text>
          <Text
            allowFontScaling
            style={[
              styles.description,
              {
                color: theme.colors.muted,
                fontFamily: isArabic ? undefined : 'IBMPlexSansArabic_400Regular',
              },
            ]}
          >
            {description}
          </Text>
        </View>
      </View>
      <View style={styles.footer}>
        <Dots
          total={total}
          activeIndex={activeIndex}
          isRTL={isRTL}
          reduceMotion={reduceMotion}
          activeColor={theme.colors.primary}
          inactiveColor={theme.colors.line}
        />
        <Button
          label={isLast ? startLabel : nextLabel}
          onPress={onNext}
          themeColors={theme.colors}
          accessibilityLabel={isLast ? startLabel : nextLabel}
          fontFamily={isArabic ? undefined : 'IBMPlexSansArabic_600SemiBold'}
          style={styles.action}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: tokens.spacing[24],
    paddingTop: tokens.spacing[16],
    paddingBottom: tokens.spacing[20],
  },
  topRow: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    minHeight: tokens.sizes.touchTarget,
    justifyContent: 'center',
    marginTop: tokens.spacing[8],
  },
  skipPlaceholder: {
    minHeight: tokens.sizes.touchTarget,
  },
  skipEnd: {
    alignSelf: 'flex-end',
    minWidth: 72,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  illustration: {
    width: tokens.onboarding.illustrationSize,
    height: tokens.onboarding.illustrationSize,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: tokens.spacing[20],
  },
  iconSurface: {
    width: tokens.onboarding.illustrationInnerSize,
    height: tokens.onboarding.illustrationInnerSize,
    borderRadius: tokens.radii.pill,
    borderWidth: tokens.onboarding.illustrationBorderWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    paddingHorizontal: tokens.spacing[12],
  },
  title: {
    fontSize: tokens.onboarding.titleFontSize,
    fontWeight: tokens.type.weight.semibold,
    lineHeight: tokens.onboarding.titleLineHeight,
    textAlign: 'center',
  },
  description: {
    marginTop: tokens.spacing[8],
    fontSize: tokens.onboarding.descriptionFontSize,
    lineHeight: tokens.onboarding.descriptionLineHeight,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: tokens.spacing[20],
  },
  action: {
    width: '100%',
    minHeight: tokens.onboarding.actionHeight,
    borderRadius: tokens.onboarding.actionRadius,
  },
});

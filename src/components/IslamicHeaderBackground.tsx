import { memo } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { ThemeColors } from '../theme/tokens';

type IslamicHeaderBackgroundProps = {
  colors: ThemeColors;
  dark: boolean;
};

export const ISLAMIC_BG_IMAGE = require('../../assets/islamic_bg.jpg');

function IslamicHeaderBackgroundComponent({
  dark,
}: IslamicHeaderBackgroundProps) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ImageBackground
        source={ISLAMIC_BG_IMAGE}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      >
        <LinearGradient
          colors={[
            dark ? 'rgba(7, 26, 22, 0.2)' : 'rgba(12, 69, 56, 0.15)',
            dark ? 'rgba(13, 20, 18, 0.65)' : 'rgba(12, 69, 56, 0.55)',
            dark ? 'rgba(13, 20, 18, 0.95)' : 'rgba(12, 69, 56, 0.92)',
          ]}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFill}
        />
      </ImageBackground>
    </View>
  );
}

export const IslamicHeaderBackground = memo(IslamicHeaderBackgroundComponent);

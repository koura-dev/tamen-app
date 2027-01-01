import { StyleSheet, View } from 'react-native';
import { tokens } from '../theme/tokens';

type SegmentedProgressProps = {
  total: number;
  activeIndex: number;
  completed: number;
  primary: string;
  current: string;
  inactive: string;
  isRTL: boolean;
};

export function SegmentedProgress({
  total,
  activeIndex,
  completed,
  primary,
  current,
  inactive,
  isRTL,
}: SegmentedProgressProps) {
  if (total > tokens.count.maxDhikrItemsPerSegment) {
    return (
      <View style={[styles.track, { backgroundColor: inactive }]}>
        <View
          style={{
            height: '100%',
            width: `${total === 0 ? 0 : (completed / total) * 100}%`,
            backgroundColor: primary,
            alignSelf: isRTL ? 'flex-end' : 'flex-start',
          }}
        />
      </View>
    );
  }
  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            { backgroundColor: index < completed ? primary : index === activeIndex ? current : inactive },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: tokens.spacing[4],
  },
  segment: {
    flex: 1,
    height: tokens.spacing[4],
    borderRadius: tokens.radii.pill,
  },
  track: {
    height: tokens.sizes.progressBarHeight,
    borderRadius: tokens.radii.pill,
    overflow: 'hidden',
  },
});

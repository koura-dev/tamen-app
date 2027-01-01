import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type ListStateViewProps = {
  state: 'loading' | 'error' | 'empty';
  message: string;
  hint?: string;
  retryLabel?: string;
  colors: ThemeColors;
  onRetry?: () => void;
};

export function ListStateView(props: ListStateViewProps) {
  return props.state === 'loading' ? (
    <Text style={[styles.message, { color: props.colors.muted }]}>{props.message}</Text>
  ) : (
    <View style={[styles.card, { backgroundColor: props.colors.surface }]}>
      <Text style={[styles.message, { color: props.colors.muted }]}>{props.message}</Text>
      {props.hint ? <Text style={[styles.hint, { color: props.colors.muted }]}>{props.hint}</Text> : null}
      {props.state === 'error' && props.onRetry ? (
        <Pressable accessibilityRole="button" onPress={props.onRetry} style={styles.retryButton}>
          <Text style={[styles.retryText, { color: props.colors.primary }]}>{props.retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: tokens.spacing[24], borderRadius: tokens.radii.listCard },
  message: { paddingVertical: tokens.spacing[16], ...tokens.typography.subtitle, textAlign: 'center' },
  hint: { ...tokens.typography.caption, textAlign: 'center' },
  retryButton: { alignSelf: 'center', paddingHorizontal: tokens.spacing[16], paddingVertical: tokens.spacing[8] },
  retryText: { ...tokens.typography.label },
});

import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { QuranReciter } from '../../settings/store';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';
import { getQuranReciter } from '../../quran/reciters';

type ReaderSettingsSheetProps = {
  visible: boolean;
  isRTL: boolean;
  fontSize: number;
  fontSizeLabel: string;
  reciterLabel: string;
  alafasyLabel: string;
  abdulBasetLabel: string;
  closeLabel: string;
  reciter: QuranReciter;
  colors: ThemeColors;
  onClose: () => void;
  onDecreaseFont: () => void;
  onIncreaseFont: () => void;
  onChangeReciter: (reciter: QuranReciter) => void;
};

export function ReaderSettingsSheet(props: ReaderSettingsSheetProps) {
  const [open, setOpen] = useState(false);
  const reciterName = getQuranReciter(props.reciter).id === 'alafasy'
    ? props.alafasyLabel
    : props.abdulBasetLabel;

  return (
    <Modal visible={props.visible} transparent animationType="fade" onRequestClose={props.onClose}>
      <Pressable accessibilityRole="button" onPress={props.onClose} style={styles.backdrop}>
        <Pressable
          accessibilityRole="none"
          onPress={() => undefined}
          style={[styles.sheet, { backgroundColor: props.colors.surface, borderColor: props.colors.line }]}
        >
          <View style={[styles.handle, { backgroundColor: props.colors.line }]} />
          <View style={[styles.row, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.label, { color: props.colors.text }]}>{props.fontSizeLabel}</Text>
            <View style={[styles.fontControls, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable accessibilityRole="button" onPress={props.onDecreaseFont} style={[styles.fontButton, { backgroundColor: props.colors.tint }]}>
                <Text style={[styles.smallA, { color: props.colors.text }]}>A</Text>
              </Pressable>
              <Text style={[styles.fontValue, { color: props.colors.muted }]}>{props.fontSize}</Text>
              <Pressable accessibilityRole="button" onPress={props.onIncreaseFont} style={[styles.fontButton, { backgroundColor: props.colors.tint }]}>
                <Text style={[styles.largeA, { color: props.colors.text }]}>A</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.reciterSection}>
            <Text style={[styles.label, { color: props.colors.text }]}>{props.reciterLabel}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpen((current) => !current)}
              style={[styles.select, { borderColor: props.colors.line, flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}
            >
              <Text numberOfLines={0} style={[styles.selectedText, { color: props.colors.text }]}>{reciterName}</Text>
              <Text style={[styles.chevron, { color: props.colors.muted }]}>{open ? '⌃' : '⌄'}</Text>
            </Pressable>
            {open ? (
              <View style={[styles.menu, { backgroundColor: props.colors.tint, borderColor: props.colors.line }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: props.reciter === 'alafasy' }}
                  onPress={() => {
                    props.onChangeReciter('alafasy');
                    setOpen(false);
                  }}
                  style={[styles.menuItem, { borderBottomColor: props.colors.line }]}
                >
                  <Text style={[styles.menuText, { color: props.reciter === 'alafasy' ? props.colors.primary : props.colors.text }]}>{props.alafasyLabel}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: props.reciter === 'abdulBasetMujawwad' }}
                  onPress={() => {
                    props.onChangeReciter('abdulBasetMujawwad');
                    setOpen(false);
                  }}
                  style={styles.menuItem}
                >
                  <Text style={[styles.menuText, { color: props.reciter === 'abdulBasetMujawwad' ? props.colors.primary : props.colors.text }]}>{props.abdulBasetLabel}</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel={props.closeLabel} onPress={props.onClose} style={[styles.closeButton, { borderColor: props.colors.line }]}>
            <Text style={[styles.closeText, { color: props.colors.primary }]}>{props.closeLabel}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { borderTopLeftRadius: tokens.radii.sheet, borderTopRightRadius: tokens.radii.sheet, borderWidth: 1, paddingHorizontal: tokens.spacing[20], paddingTop: tokens.spacing[8], paddingBottom: tokens.spacing[24], gap: tokens.spacing[20] },
  handle: { alignSelf: 'center', width: tokens.quran.readerSettingsHandleWidth, height: tokens.spacing[4], borderRadius: tokens.radii.pill },
  row: { alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing[12] },
  label: { fontFamily: tokens.typography.label.fontFamily, fontSize: tokens.type.body, fontWeight: tokens.type.weight.semibold },
  fontControls: { alignItems: 'center', gap: tokens.spacing[8] },
  fontButton: { width: 44, height: 44, borderRadius: tokens.radii.medium, alignItems: 'center', justifyContent: 'center' },
  smallA: { fontSize: 14 },
  largeA: { fontSize: 22 },
  fontValue: { minWidth: 32, textAlign: 'center', fontSize: tokens.type.caption },
  reciterSection: { gap: tokens.spacing[8] },
  select: { minHeight: 48, borderWidth: 1, borderRadius: tokens.radii.medium, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: tokens.spacing[12] },
  selectedText: { flex: 1, flexShrink: 1, flexWrap: 'wrap', fontFamily: tokens.typography.label.fontFamily, fontSize: tokens.type.body },
  chevron: { fontSize: 18, width: 24, textAlign: 'center' },
  menu: { borderWidth: 1, borderRadius: tokens.radii.medium, overflow: 'hidden' },
  menuItem: { minHeight: 48, paddingHorizontal: tokens.spacing[12], justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  menuText: { fontFamily: tokens.typography.label.fontFamily, fontSize: tokens.type.body },
  closeButton: { minHeight: 44, borderWidth: 1, borderRadius: tokens.radii.medium, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontFamily: tokens.typography.label.fontFamily, fontSize: tokens.type.body, fontWeight: tokens.type.weight.semibold },
});

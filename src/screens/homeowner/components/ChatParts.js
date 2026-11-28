import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../../../constants/colors';

// Small outlined tag telling inquiries apart from tenants (word, not just colour)
export function KindTag({ kind }) {
  const inquiry = kind === 'inquiry';
  return (
    <View style={[styles.tag, inquiry ? styles.inquiry : styles.tenant]}>
      <Text style={[styles.text, inquiry && styles.inquiryText]}>{inquiry ? 'Inquiry' : 'Tenant'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 6, borderWidth: 1 },
  inquiry: { borderColor: COLORS.vermilion },
  tenant: { borderColor: COLORS.ashGrey },
  text: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  inquiryText: { color: COLORS.vermilion },
});

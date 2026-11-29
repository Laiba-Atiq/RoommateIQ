import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import { InfoChip, VerifiedChip } from '../../roommate/components/Cards';

// How each verification status looks. Like other statuses in the app it is an
// outlined word + icon (never colour alone), so it doesn't get mixed up with the
// cyan availability chip next to it. Vermilion = hidden and waiting on you.
export const VERIFICATION_LOOK = {
  Verified: { label: 'Verified', icon: 'shield-checkmark', color: COLORS.success }, // success green, with a check icon
  'In review': { label: 'In review', icon: 'time-outline', color: COLORS.charcoal },
  'Needs changes': { label: 'Needs changes', icon: 'alert-circle-outline', color: COLORS.vermilion },
  'Not submitted': { label: 'Not verified', icon: 'shield-outline', color: COLORS.vermilion },
};

// The same chips as every card in the app: green Verified chip, cyan chip (icon + words) for the rest.
export function VerificationBadge({ status = 'Not submitted' }) {
  if (status === 'Verified') return <VerifiedChip />;
  const look = VERIFICATION_LOOK[status] ?? VERIFICATION_LOOK['Not submitted'];
  return <InfoChip icon={look.icon} text={look.label} />;
}

// One-line explanation of what each status means for the listing
export const verificationMessage = (status) =>
  ({
    Verified: 'Listed publicly. Roommates can find this room.',
    'In review': "We're checking your documents. The room goes live once approved.",
    'Needs changes': 'A document was sent back. Fix it to get listed.',
    'Not submitted': 'Hidden from roommates until you upload documents.',
  })[status] ?? '';

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: COLORS.offWhite,
  },
  text: { fontSize: 11, fontWeight: '700' },
});

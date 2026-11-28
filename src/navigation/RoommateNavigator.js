import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

import COLORS from '../constants/colors';
import ComingSoon from '../components/ComingSoon';
import AuthButton from '../components/AuthButton';
import { logout } from '../services/auth';
import { resetTo } from './navigationRef';

// ROOMMATE section — built on the Laiba branch.
// Everything roommate-specific lives in src/screens/roommate and this file.
export default function RoommateNavigator() {
  return (
    <SafeAreaView style={styles.safe}>
      <ComingSoon icon="people-outline" title="Roommate">
        <AuthButton
          title="Log out"
          onPress={() => {
            logout();
            resetTo('Welcome');
          }}
        />
      </ComingSoon>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
});

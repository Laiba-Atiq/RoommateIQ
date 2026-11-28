import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

import COLORS from '../constants/colors';
import ComingSoon from '../components/ComingSoon';
import AuthButton from '../components/AuthButton';
import { logout } from '../services/auth';
import { resetTo } from './navigationRef';

// HOMEOWNER section — built on the Saood branch.
// Everything homeowner-specific lives in src/screens/homeowner and this file.
export default function HomeownerNavigator() {
  return (
    <SafeAreaView style={styles.safe}>
      <ComingSoon icon="home-outline" title="Homeowner">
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

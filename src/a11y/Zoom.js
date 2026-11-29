import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useA11y } from './settings';

// Zoom for low vision: draws the whole app bigger, like zooming a web page.
// The app is laid out in a smaller space (screen size / zoom) and then scaled
// up to fill the screen, so text, icons and buttons all grow together and
// lines re-wrap instead of running off the edge. Taps still land where you see.
export default function Zoom({ children }) {
  const { zoom } = useA11y();
  const [size, setSize] = useState(null);
  return (
    <View style={styles.fill} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {size && (
        <View
          style={{
            width: size.width / zoom,
            height: size.height / zoom,
            transform: [{ scale: zoom }],
            transformOrigin: 'top left',
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
});

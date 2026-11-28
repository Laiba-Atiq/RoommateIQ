import { createContext, useContext, useRef, useState } from 'react';
import { Animated, useWindowDimensions } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

// Scroll-linked reveal: a child fades and rises into place as it scrolls into view.
// A screen provides { scrollY, contentRef } through RevealContext; outside one (or with
// "Reduce motion" on) the child is simply shown.
//
// HCI: feedback and a sense of place while scrolling; no looping or autoplay
// (it only moves when the user does), and it respects Reduce motion.
export const RevealContext = createContext(null);

export default function Reveal({ children, style }) {
  const ctx = useContext(RevealContext);
  const reduce = useReduceMotion();
  const { height } = useWindowDimensions();
  const ref = useRef(null);
  const [top, setTop] = useState(null);

  const onLayout = () => {
    if (!ctx?.contentRef?.current || !ref.current) return;
    ref.current.measureLayout(
      ctx.contentRef.current,
      (_x, y) => setTop(y),
      () => {}
    );
  };

  if (!ctx || reduce || top == null) {
    return (
      <Animated.View ref={ref} onLayout={onLayout} style={style}>
        {children}
      </Animated.View>
    );
  }
  const start = top - height + 60;
  const range = [start, start + 140];
  return (
    <Animated.View
      ref={ref}
      style={[
        style,
        {
          opacity: ctx.scrollY.interpolate({ inputRange: range, outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ translateY: ctx.scrollY.interpolate({ inputRange: range, outputRange: [32, 0], extrapolate: 'clamp' }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

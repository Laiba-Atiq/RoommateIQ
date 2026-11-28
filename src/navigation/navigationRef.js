import { createNavigationContainerRef } from '@react-navigation/native';

// Lets any screen (even inside nested tabs) jump to a top-level route,
// e.g. after login or logout. SHARED by both roles.
export const navigationRef = createNavigationContainerRef();

// Replace the whole history with one route, so "back" can't return to it.
export function resetTo(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.reset({ index: 0, routes: [{ name, params }] });
  }
}

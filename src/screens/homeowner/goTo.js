// Open any homeowner page from anywhere in the homeowner section.
// Tabs live inside the "HomeownerTabs" screen, so they need the nested form;
// everything else (RoomDetail, Reviews, GuestProfile, ...) is a stack screen.
export const HOMEOWNER_TABS = ['Home', 'Rooms', 'Maintenance', 'Messages', 'Account'];

export default function goTo(navigation, screen, params) {
  if (HOMEOWNER_TABS.includes(screen)) {
    navigation.navigate('HomeownerTabs', { screen, params });
  } else {
    navigation.navigate(screen, params);
  }
}

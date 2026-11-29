import { useState } from 'react';
import ChatList from '../../components/ChatList';
import { useRoommateStore } from './RoommateStore';

// Messages: conversations only (notifications live behind the bell on Home).
// Same list as the homeowner side (components/ChatList.js): search, Unread / Owners /
// Roommates categories, then plain chat rows. Tap a chat to open it.
const KINDS = [
  { key: 'owner', label: 'Owners' },
  { key: 'person', label: 'Roommates' },
];

export default function RoommateMessagesScreen({ navigation }) {
  const { conversations } = useRoommateStore();
  const [filters, setFilters] = useState([]);
  const [query, setQuery] = useState('');
  const items = conversations.map((c) => {
    const last = c.messages[c.messages.length - 1];
    return {
      id: c.id,
      name: c.name,
      kind: c.with.kind,
      tag: c.with.kind === 'owner' ? 'Owner' : 'Roommate',
      unread: c.unread,
      last: last?.text ?? 'No messages yet',
      mine: last?.from === 'me',
      time: last?.time ?? '',
      onPress: () => navigation.navigate('SeekerChat', { target: c.with }),
    };
  });
  return <ChatList items={items} kinds={KINDS} filters={filters} onFiltersChange={setFilters} query={query} onQueryChange={setQuery} />;
}

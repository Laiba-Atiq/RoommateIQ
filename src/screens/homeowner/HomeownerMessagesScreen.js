import { useEffect, useState } from 'react';
import ChatList from '../../components/ChatList';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';

// Messages tab: chats with tenants and with people asking about rooms.
// Same list as the room-seeker side (components/ChatList.js): search, Unread / Tenants /
// Inquiries categories, then plain chat rows.
const KINDS = [
  { key: 'tenant', label: 'Tenants' },
  { key: 'inquiry', label: 'Inquiries' },
];

export default function HomeownerMessagesScreen({ navigation, route }) {
  const { conversations } = useHomeownerStore();
  const [filters, setFilters] = useState([]);
  const [query, setQuery] = useState('');

  // Other screens can open this tab on a filter, e.g. "new room inquiries" in Maintenance
  useEffect(() => {
    if (route.params?.filter) {
      setFilters([route.params.filter]);
      navigation.setParams({ filter: undefined });
    }
  }, [route.params?.filter]);

  const items = conversations.map((c) => {
    const last = c.messages[c.messages.length - 1];
    return {
      id: c.id,
      name: c.name,
      kind: c.kind,
      tag: c.kind === 'inquiry' ? 'Inquiry' : 'Tenant',
      unread: c.unread,
      last: last?.text ?? '',
      mine: last?.from === 'me',
      time: last?.time ?? '',
      onPress: () => goTo(navigation, 'Chat', { conversationId: c.id }),
    };
  });
  return <ChatList items={items} kinds={KINDS} filters={filters} onFiltersChange={setFilters} query={query} onQueryChange={setQuery} />;
}

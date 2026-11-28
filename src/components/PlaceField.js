import { View } from 'react-native';
import OptionChips from './OptionChips';
import TextField from './TextField';

// "Where do you belong?": type any place, or tap a suggestion.
// Typing filters the suggestions; if nothing matches, your own text is kept, so
// every town works without a huge list (flexibility) while the chips give
// recognition rather than recall. Capitalises as you leave the field.
export const CITIES = [
  'Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Peshawar',
  'Faisalabad', 'Multan', 'Quetta', 'Sialkot', 'Hyderabad',
];

const titleCase = (v) => v.replace(/\s+/g, ' ').trim().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export default function PlaceField({ label = 'Where do you belong?', value, onChange }) {
  const q = value.trim().toLowerCase();
  const matches = (q ? CITIES.filter((c) => c.toLowerCase().startsWith(q)) : CITIES).slice(0, 5);
  const selected = CITIES.find((c) => c.toLowerCase() === q) ?? '';
  return (
    <View style={{ gap: 12 }}>
      <TextField
        label={label}
        icon="location-outline"
        placeholder="e.g. Lahore"
        autoCapitalize="words"
        maxLength={30}
        value={value}
        onChangeText={onChange}
        onBlur={() => onChange(titleCase(value))}
      />
      {matches.length > 0 && <OptionChips options={matches} value={selected} onChange={onChange} />}
    </View>
  );
}

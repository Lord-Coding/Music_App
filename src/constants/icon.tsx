import { Ionicons } from '@expo/vector-icons';
import ListVideo from 'lucide-react-native/icons/list-video';

type TabIconProps = {
  color: string;
  focused: boolean;
};

export const icon = {
  index: ({ color, focused }: TabIconProps) => (
    <Ionicons name={focused ? 'musical-notes' : 'musical-notes-outline'} size={22} color={color} />
  ),
  playlist: ({ color, focused }: TabIconProps) => (
    <ListVideo size={22} color={color} fill={focused ? color : 'none'} />
  ),
  favorites: ({ color, focused }: TabIconProps) => (
    <Ionicons name={focused ? 'heart' : 'heart-outline'} size={22} color={color} />
  ),
};

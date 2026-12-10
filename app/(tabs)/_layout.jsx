import { Redirect, Tabs } from 'expo-router';
import { Text } from 'react-native';
import { CommunityProvider, useCommunity } from '../../src/context/CommunityContext';
import { useSession } from '../../src/context/SessionContext';
import LoadingScreen from '../../src/screens/LoadingScreen';

function AuthenticatedTabs() {
  const { unreadCount } = useCommunity();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: '#F6F4EF' },
      tabBarActiveTintColor: '#315A45', tabBarInactiveTintColor: '#92948C',
      tabBarStyle: { height: 67, backgroundColor: '#FFFDF9', borderTopColor: '#E7E3D9', paddingTop: 7, paddingBottom: 5 },
      tabBarLabelStyle: { fontSize: 9, marginTop: 2 } }}>
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21, lineHeight: 24 }}>⌂</Text> }} />
      <Tabs.Screen name="teams" options={{ title: 'Teams', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19, lineHeight: 24 }}>▦</Text> }} />
      <Tabs.Screen name="inbox" options={{ title: 'Inbox', tabBarBadge: unreadCount > 0 ? (unreadCount > 99 ? '99+' : unreadCount) : undefined, tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19, lineHeight: 24 }}>♧</Text> }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21, lineHeight: 24 }}>♡</Text> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19, lineHeight: 24 }}>◯</Text> }} />
    </Tabs>
  );
}

export default function TabLayout() {
  const { isReady, user } = useSession();
  if (!isReady) return <LoadingScreen />;
  if (!user) return <Redirect href="/auth" />;
  return <CommunityProvider><AuthenticatedTabs /></CommunityProvider>;
}

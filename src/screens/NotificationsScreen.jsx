import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BrandHeader } from '../components/BrandHeader';
import { ErrorBanner, SectionHeading, SmallLabel } from '../components/Primitives';
import { useCommunity } from '../context/CommunityContext';
import { useSession } from '../context/SessionContext';
import { COLORS } from '../theme/colors';
import { styles } from '../theme/styles';

export default function NotificationsScreen() {
  const { user } = useSession();
  const { incomingRequests, notifications, unreadCount, error, refreshInbox, markNotificationsRead, respondToConnection } = useCommunity();
  const card = { backgroundColor: COLORS.white, borderColor: COLORS.line, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 };
  const button = { borderRadius: 8, paddingVertical: 9, paddingHorizontal: 15, alignItems: 'center', minWidth: 94 };
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <BrandHeader user={user} />
        <ErrorBanner>{error}</ErrorBanner>
        <SmallLabel>YOUR INBOX</SmallLabel>
        <Text style={styles.pageTitle}>Requests & updates.</Text>
        <Text style={styles.pageSubtitle}>See who wants to connect and what happened to your requests.</Text>

        <View style={styles.sectionBlock}>
          <SectionHeading title={`Connection requests${incomingRequests.length ? ` (${incomingRequests.length})` : ''}`} action="Refresh" onAction={refreshInbox} />
          {incomingRequests.length ? incomingRequests.map((request) => (
            <View key={request.id} style={card}>
              <Text style={{ color: COLORS.ink, fontSize: 15, fontWeight: '700' }}>{request.requester.name}</Text>
              <Text style={{ color: COLORS.muted, fontSize: 12, marginTop: 3 }}>{request.requester.course || 'Student'} · Year {request.requester.year}</Text>
              <Text style={{ color: COLORS.ink, fontSize: 12, lineHeight: 18, marginTop: 7 }}>{request.requester.lookingFor || 'Would like to connect with you.'}</Text>
              {request.requester.skills.length ? <Text style={{ color: COLORS.green, fontSize: 11, marginTop: 5 }}>{request.requester.skills.join(' · ')}</Text> : null}
              <View style={{ flexDirection: 'row', gap: 9, marginTop: 12 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Accept request from ${request.requester.name}`} onPress={() => respondToConnection(request.id, 'accepted')} style={[button, { backgroundColor: COLORS.green }]}><Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Accept</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`Decline request from ${request.requester.name}`} onPress={() => respondToConnection(request.id, 'declined')} style={[button, { backgroundColor: COLORS.rustPale }]}><Text style={{ color: COLORS.rust, fontWeight: '700', fontSize: 12 }}>Decline</Text></Pressable>
              </View>
            </View>
          )) : <View style={[card, { alignItems: 'center', paddingVertical: 22 }]}><Text style={{ color: COLORS.muted, fontSize: 13 }}>No pending connection requests.</Text></View>}
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeading title="Recent updates" action={unreadCount ? 'Mark read' : undefined} onAction={markNotificationsRead} />
          {notifications.length ? notifications.map((item) => (
            <View key={item.id} style={[card, !item.read && { borderLeftWidth: 3, borderLeftColor: COLORS.rust }]}>
              <Text style={{ color: COLORS.ink, fontSize: 13, fontWeight: '700' }}>{item.title}</Text>
              <Text style={{ color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{item.message}</Text>
              <Text style={{ color: COLORS.muted, fontSize: 10, marginTop: 7 }}>{item.actorName} · {new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
          )) : <View style={[card, { alignItems: 'center', paddingVertical: 22 }]}><Text style={{ color: COLORS.muted, fontSize: 13 }}>Your updates will appear here.</Text></View>}
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

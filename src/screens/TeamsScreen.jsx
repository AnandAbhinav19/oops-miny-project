import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BrandHeader } from '../components/BrandHeader';
import TeamCard from '../components/TeamCard';
import { ErrorBanner, SectionHeading, SmallLabel } from '../components/Primitives';
import { useCommunity } from '../context/CommunityContext';
import { useSession } from '../context/SessionContext';
import { styles } from '../theme/styles';

export default function TeamsScreen() {
  const router = useRouter();
  const { user } = useSession();
  const { teams, joinedIds, joinTeam, isLoading, error } = useCommunity();

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <BrandHeader user={user} onProfilePress={() => router.push('/(tabs)/profile')} />
        <ErrorBanner>{error}</ErrorBanner>
        <View style={styles.greetingBlock}>
          <SmallLabel>PROJECTS AROUND CAMPUS</SmallLabel>
          <Text style={styles.pageTitle}>Find your{ '\n' }<Text style={styles.pageTitleAccent}>kind of team.</Text></Text>
          <Text style={styles.pageSubtitle}>Good ideas grow when the right people meet.</Text>
        </View>
        <View style={styles.sectionBlock}>
          <SectionHeading title="Teams looking for you" action="People" onAction={() => router.push('/(tabs)/discover')} />
          <Text style={styles.sectionSubtitle}>See what other students are making.</Text>
          {isLoading ? <View style={styles.loadingInline}><ActivityIndicator color="#315A45" /></View> : teams.length ? teams.map((team) => (
            <TeamCard key={team.id} team={team} joined={joinedIds.includes(team.id)} onJoin={() => joinTeam(team)} />
          )) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyMark}>▦</Text>
              <Text style={styles.emptyTitle}>No teams yet</Text>
              <Text style={styles.emptyBody}>{error ? 'Check the API connection, then try again.' : 'New projects will show up here.'}</Text>
            </View>
          )}
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BrandHeader } from '../components/BrandHeader';
import StudentCard from '../components/StudentCard';
import { ErrorBanner, SectionHeading, SmallLabel } from '../components/Primitives';
import { useCommunity } from '../context/CommunityContext';
import { useSession } from '../context/SessionContext';
import { styles } from '../theme/styles';

const FILTERS = ['All skills', 'Design', 'Development', 'Data'];
const FILTER_TERMS = {
  Design: ['design', 'figma', 'research', 'illustrator'],
  Development: ['react', 'javascript', 'node', 'frontend', 'api'],
  Data: ['data', 'python', 'sql'],
};

export default function PeopleScreen({ savedOnly = false }) {
  const router = useRouter();
  const { user } = useSession();
  const { students, savedIds, connectionStatuses, toggleSaved, sendConnection, isLoading, error } = useCommunity();
  const [activeFilter, setActiveFilter] = useState('All skills');
  const [query, setQuery] = useState('');
  const title = savedOnly ? 'Your saved people' : 'People to meet';

  const visibleStudents = useMemo(() => {
    let people = savedOnly ? students.filter((person) => savedIds.includes(person.id)) : students;
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery) {
      people = people.filter((person) => `${person.name} ${person.course} ${person.skills.join(' ')} ${person.lookingFor} ${person.bio}`.toLowerCase().includes(normalizedQuery));
    }
    if (activeFilter !== 'All skills') {
      const terms = FILTER_TERMS[activeFilter] || [];
      people = people.filter((person) => person.skills.some((skill) => terms.some((term) => skill.toLowerCase().includes(term))));
    }
    return people;
  }, [activeFilter, query, savedIds, savedOnly, students]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <BrandHeader user={user} onProfilePress={() => router.push('/(tabs)/profile')} />
        <ErrorBanner>{error}</ErrorBanner>
        <View style={styles.greetingBlock}>
          <SmallLabel>{savedOnly ? 'YOUR SHORTLIST' : 'YOUR CAMPUS, YOUR COMMUNITY'}</SmallLabel>
          <Text style={styles.pageTitle}>{savedOnly ? <>People worth{'\n'}keeping close.</> : <>Make something{'\n'}<Text style={styles.pageTitleAccent}>good together.</Text></>}</Text>
          <Text style={styles.pageSubtitle}>{savedOnly ? 'Pick up a conversation when you’re ready.' : 'Find your people. Bring an idea to life.'}</Text>
        </View>

        {!savedOnly ? (
          <View style={styles.featureCard}>
            <View style={styles.featureTextBlock}>
              <SmallLabel style={styles.featureEyebrow}>A GOOD PLACE TO START</SmallLabel>
              <Text style={styles.featureTitle}>Have an idea{ '\n' }but need a team?</Text>
              <Text style={styles.featureBody}>Meet students who want to make it real.</Text>
              <Pressable style={styles.featureButton} onPress={() => router.push('/(tabs)/teams')}>
                <Text style={styles.featureButtonText}>Find a team</Text><Text style={styles.featureButtonArrow}>↗</Text>
              </Pressable>
            </View>
            <View style={styles.featureArt}>
              <View style={styles.artCircleLarge} /><View style={styles.artCircleSmall} />
              <Text style={styles.artSparkle}>✳</Text>
              <View style={styles.artNote}><Text style={styles.artNoteText}>better{ '\n' }together</Text></View>
            </View>
          </View>
        ) : null}

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search people, skills, courses"
            placeholderTextColor="#9B9C94"
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Search people and skills"
          />
          {query.length > 0 ? <Pressable onPress={() => setQuery('')}><Text style={styles.clearSearch}>×</Text></Pressable> : null}
        </View>

        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {FILTERS.map((filter) => {
              const selected = activeFilter === filter;
              return <Pressable key={filter} onPress={() => setActiveFilter(filter)} style={[styles.filterChip, selected && styles.filterChipActive]}><Text style={[styles.filterText, selected && styles.filterTextActive]}>{filter}</Text></Pressable>;
            })}
          </ScrollView>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeading title={title} action={savedOnly ? 'Discover people' : 'See everyone'} onAction={() => savedOnly ? router.push('/(tabs)/discover') : setActiveFilter('All skills')} />
          <Text style={styles.sectionSubtitle}>{savedOnly ? 'People you would like to connect with.' : 'Students with skills that could complement yours.'}</Text>
          {isLoading ? (
            <View style={styles.loadingInline}><ActivityIndicator color="#315A45" /></View>
          ) : visibleStudents.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.studentList}>
              {visibleStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  saved={savedIds.includes(student.id)}
                  onSave={() => toggleSaved(student)}
                  connectionStatus={connectionStatuses[student.id] || 'none'}
                  onConnect={() => sendConnection(student)}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyMark}>{savedOnly ? '♡' : '⌕'}</Text>
              <Text style={styles.emptyTitle}>{savedOnly ? 'Nothing saved yet' : 'No matches just yet'}</Text>
              <Text style={styles.emptyBody}>{savedOnly ? 'Tap the heart on someone’s card to keep them here.' : error ? 'Check the API connection, then try again.' : 'Try another skill or a shorter search.'}</Text>
              {savedOnly ? <Pressable onPress={() => router.push('/(tabs)/discover')}><Text style={styles.textAction}>Meet people <Text style={styles.actionArrow}>↗</Text></Text></Pressable> : null}
            </View>
          )}
        </View>

        {!savedOnly ? (
          <View style={styles.weekNote}>
            <View style={styles.weekNoteIcon}><Text style={styles.weekNoteIconText}>✳</Text></View>
            <View style={styles.weekNoteCopy}><Text style={styles.weekNoteTitle}>A small thought for the week</Text><Text style={styles.weekNoteBody}>Your next great teammate might be learning something new, just like you.</Text></View>
          </View>
        ) : null}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import ProfileEditor from '../components/ProfileEditor';
import { BrandHeader } from '../components/BrandHeader';
import { ErrorBanner, SkillTag, SmallLabel } from '../components/Primitives';
import { useCommunity } from '../context/CommunityContext';
import { useSession } from '../context/SessionContext';
import { styles } from '../theme/styles';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, updateProfile, signOut } = useSession();
  const { error } = useCommunity();
  const [editing, setEditing] = useState(false);

  async function handleSignOut() {
    await signOut();
    router.replace('/auth');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <BrandHeader user={user} onProfilePress={() => {}} />
      <ErrorBanner>{error}</ErrorBanner>
      <View style={styles.profilePage}>
        <SmallLabel>YOUR SPACE</SmallLabel>
        <Text style={styles.pageTitle}>A little about you.</Text>
        <View style={styles.profileCard}>
          <View style={[styles.avatar, styles.profileAvatar]}>
            <Text style={styles.avatarInitials}>{user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</Text>
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <Text style={styles.studentCourse}>{user.course || 'Add your course'}{user.year ? ` · Year ${user.year}` : ''}</Text>
          <Text style={styles.profileEmail}>{user.email}</Text>
          {user.bio ? <Text style={styles.profileBio}>{user.bio}</Text> : null}
          <View style={styles.profileDivider} />
          <SmallLabel>SKILLS YOU BRING</SmallLabel>
          <View style={styles.tagWrap}>
            {(user.skills || []).length ? user.skills.map((skill, index) => <SkillTag key={skill} label={skill} tone={index === 0 ? 'green' : 'neutral'} />) : <Text style={styles.profileEmptySkills}>Add a few skills to help teammates find you.</Text>}
          </View>
          {user.lookingFor ? <Text style={styles.profileLookingFor}>Looking for: {user.lookingFor}</Text> : null}
          <Pressable style={styles.editButton} onPress={() => setEditing(true)}><Text style={styles.editButtonText}>Edit your profile</Text></Pressable>
          <Pressable style={styles.signOutButton} onPress={handleSignOut}><Text style={styles.signOutText}>Sign out</Text></Pressable>
        </View>
        <View style={styles.profileNote}><Text style={styles.profileNoteMark}>✳</Text><Text style={styles.profileNoteText}>Good teams start with people who are curious. Keep showing up as you.</Text></View>
      </View>
      {editing ? <ProfileEditor visible user={user} onClose={() => setEditing(false)} onSave={updateProfile} /> : null}
    </View>
  );
}

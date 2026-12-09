import { Pressable, Text, View } from 'react-native';
import { styles } from '../theme/styles';
import { SkillTag } from './Primitives';

export default function TeamCard({ team, joined, onJoin }) {
  const memberCount = team.members.length;
  return (
    <View style={styles.teamCard}>
      <View style={[styles.teamMark, { backgroundColor: team.tone }]}><Text style={styles.teamMarkText}>{team.mark}</Text></View>
      <View style={styles.teamCopy}>
        <Text style={styles.teamTitle}>{team.title}</Text>
        <Text style={styles.teamDetail}>{team.detail}</Text>
        <View style={styles.tagWrap}>
          {team.roles.map((role, index) => <SkillTag key={role} label={role} tone={index === 0 ? 'green' : 'neutral'} />)}
        </View>
        <View style={styles.teamFooter}>
          <Text style={styles.teamMembers}>{memberCount} of {team.maxMembers} members</Text>
          <Pressable style={[styles.joinButton, joined && styles.joinButtonDone]} onPress={onJoin} disabled={joined}>
            <Text style={[styles.joinButtonText, joined && styles.joinButtonTextDone]}>{joined ? 'Joined ✓' : 'Join team'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

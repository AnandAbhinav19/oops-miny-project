import { Pressable, Text, View } from 'react-native';
import { styles } from '../theme/styles';
import { SkillTag } from './Primitives';

export default function StudentCard({ student, saved, onSave, onConnect, connectionStatus = 'none' }) {
  const requested = connectionStatus === 'pending';
  const connected = connectionStatus === 'accepted';
  const disabled = requested || connected;
  const actionLabel = connected ? 'Connected ✓' : requested ? 'Request sent ✓' : connectionStatus === 'declined' ? 'Send again' : 'Say hello';
  return (
    <View style={styles.studentCard}>
      <View style={styles.studentTopRow}>
        <View style={[styles.avatar, { backgroundColor: student.color }]}>
          <Text style={styles.avatarInitials}>{student.initials}</Text>
          {student.online ? <View style={styles.onlineDot} /> : null}
        </View>
        <Pressable onPress={onSave} style={styles.saveButton} accessibilityLabel={saved ? `Unsave ${student.name}` : `Save ${student.name}`}>
          <Text style={[styles.saveIcon, saved && styles.saveIconActive]}>{saved ? '♥' : '♡'}</Text>
        </Pressable>
      </View>
      <Text style={styles.studentName}>{student.name}</Text>
      <Text style={styles.studentCourse}>{student.course}</Text>
      {student.bio ? <Text numberOfLines={2} style={styles.studentBio}>{student.bio}</Text> : null}
      <View style={styles.tagWrap}>
        {student.skills.map((skill, index) => <SkillTag key={skill} label={skill} tone={index === 0 ? 'green' : 'neutral'} />)}
      </View>
      <View style={styles.lookingFor}>
        <Text style={styles.lookingForLabel}>HOPING TO FIND</Text>
        <Text style={styles.lookingForText}>{student.lookingFor || 'A good project to join'}</Text>
      </View>
      <Pressable style={[styles.connectButton, disabled && styles.connectButtonDone]} onPress={onConnect} disabled={disabled}>
        <Text style={[styles.connectButtonText, disabled && styles.connectButtonTextDone]}>{actionLabel}</Text>
        {!disabled ? <Text style={styles.connectArrow}>↗</Text> : null}
      </Pressable>
    </View>
  );
}

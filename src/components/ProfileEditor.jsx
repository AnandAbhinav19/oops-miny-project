import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import AuthField from './AuthField';
import { SmallLabel } from './Primitives';
import { styles } from '../theme/styles';
import { COLORS } from '../theme/colors';

export default function ProfileEditor({ visible, user, onClose, onSave }) {
  const [draft, setDraft] = useState(user);
  const [skillsText, setSkillsText] = useState((user.skills || []).join(', '));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    setError('');
    setBusy(true);
    try {
      const updated = await onSave({
        ...draft,
        year: Number(draft.year) || 1,
        skills: skillsText.split(',').map((skill) => skill.trim()).filter(Boolean),
      });
      if (updated) onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.editorScreen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.editorHeader}>
          <Pressable onPress={onClose}><Text style={styles.editorCancel}>Cancel</Text></Pressable>
          <Text style={styles.editorHeading}>Edit your profile</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.editorContent} keyboardShouldPersistTaps="handled">
          <SmallLabel>LET PEOPLE GET TO KNOW YOU</SmallLabel>
          <AuthField label="YOUR NAME" value={draft.name || ''} onChangeText={(value) => update('name', value)} placeholder="Your name" autoCapitalize="words" />
          <AuthField label="COURSE OR PROGRAMME" value={draft.course || ''} onChangeText={(value) => update('course', value)} placeholder="e.g. Computer Science" autoCapitalize="words" />
          <AuthField label="YEAR OF STUDY" value={String(draft.year || 1)} onChangeText={(value) => update('year', value.replace(/[^0-9]/g, ''))} placeholder="1" keyboardType="number-pad" />
          <AuthField label="SKILLS (SEPARATE WITH COMMAS)" value={skillsText} onChangeText={setSkillsText} placeholder="e.g. Figma, JavaScript, writing" autoCapitalize="sentences" />
          <AuthField label="WHAT ARE YOU LOOKING FOR?" value={draft.lookingFor || ''} onChangeText={(value) => update('lookingFor', value)} placeholder="A teammate, a project, a mentor..." autoCapitalize="sentences" />
          <AuthField label="A SHORT INTRO" value={draft.bio || ''} onChangeText={(value) => update('bio', value)} placeholder="A little about you" multiline numberOfLines={3} autoCapitalize="sentences" />
          {error ? <Text style={styles.authError}>{error}</Text> : null}
          <Pressable style={[styles.authSubmit, busy && styles.disabledButton]} onPress={save} disabled={busy}>
            {busy ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.authSubmitText}>Save changes</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

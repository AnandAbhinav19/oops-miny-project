import { Text, View } from 'react-native';
import { styles } from '../theme/styles';

export function SmallLabel({ children, style }) {
  return <Text style={[styles.smallLabel, style]}>{children}</Text>;
}

export function SectionHeading({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text onPress={onAction} style={styles.textAction}>{action} <Text style={styles.actionArrow}>↗</Text></Text> : null}
    </View>
  );
}

export function SkillTag({ label, tone = 'neutral' }) {
  const toneStyle = tone === 'green' ? styles.tagGreen : tone === 'rust' ? styles.tagRust : styles.tagNeutral;
  return <View style={[styles.skillTag, toneStyle]}><Text style={styles.skillTagText}>{label}</Text></View>;
}

export function ErrorBanner({ children }) {
  if (!children) return null;
  return <View style={styles.errorBanner}><Text style={styles.errorBannerText}>{children}</Text></View>;
}

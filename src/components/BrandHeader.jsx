import { Pressable, Text, View } from 'react-native';
import { styles } from '../theme/styles';

export function BrandHeader({ user, onProfilePress }) {
  const initial = user?.name?.[0]?.toUpperCase() || 'S';
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>t</Text></View>
        <Text style={styles.brandName}>teamer</Text>
      </View>
      <Pressable style={styles.headerProfile} onPress={onProfilePress} accessibilityLabel="Open profile">
        <Text style={styles.headerProfileText}>{initial}</Text>
      </Pressable>
    </View>
  );
}

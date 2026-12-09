import { ActivityIndicator, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../theme/colors';
import { styles } from '../theme/styles';

export default function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <StatusBar style="dark" />
      <ActivityIndicator color={COLORS.green} />
      <Text style={styles.loadingText}>Getting your space ready…</Text>
    </View>
  );
}

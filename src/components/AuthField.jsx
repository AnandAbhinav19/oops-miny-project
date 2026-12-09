import { Text, TextInput, View } from 'react-native';
import { styles } from '../theme/styles';

export default function AuthField({ label, ...inputProps }) {
  return (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <TextInput {...inputProps} style={[styles.authInput, inputProps.style]} placeholderTextColor="#9B9C94" autoCorrect={false} />
    </View>
  );
}

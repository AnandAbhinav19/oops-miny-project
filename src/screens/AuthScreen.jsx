import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AuthField from '../components/AuthField';
import { SmallLabel } from '../components/Primitives';
import { isApiConfigured } from '../services/api';
import { useSession } from '../context/SessionContext';
import { COLORS } from '../theme/colors';
import { styles } from '../theme/styles';

export default function AuthScreen() {
  const { authenticate } = useSession();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  async function submit() {
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, { ...(registering ? { name } : {}), email: email.trim().toLowerCase(), password });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.authScreen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        <View style={styles.authBrandRow}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>t</Text></View>
          <Text style={styles.brandName}>teamer</Text>
        </View>
        <View style={styles.authIllustration}>
          <View style={styles.authShapeGreen} /><View style={styles.authShapeRust} />
          <Text style={styles.authIllustrationText}>good things{ '\n' }are made together</Text>
          <Text style={styles.authIllustrationSpark}>✳</Text>
        </View>
        <SmallLabel>YOUR CAMPUS, YOUR COMMUNITY</SmallLabel>
        <Text style={styles.authTitle}>{registering ? 'Make yourself at home.' : 'Welcome back.'}</Text>
        <Text style={styles.authSubtitle}>{registering ? 'Create an account to meet your next collaborators.' : 'Sign in to find people who want to build with you.'}</Text>
        {registering ? <AuthField label="YOUR NAME" value={name} onChangeText={setName} placeholder="How should we call you?" autoCapitalize="words" /> : null}
        <AuthField label="EMAIL ADDRESS" value={email} onChangeText={setEmail} placeholder="you@university.edu" keyboardType="email-address" autoCapitalize="none" />
        <AuthField label="PASSWORD" value={password} onChangeText={setPassword} placeholder={registering ? 'At least 8 characters' : 'Your password'} secureTextEntry autoCapitalize="none" />
        {error ? <Text style={styles.authError}>{error}</Text> : null}
        <Pressable style={[styles.authSubmit, busy && styles.disabledButton]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.authSubmitText}>{registering ? 'Create your account' : 'Sign in'} <Text style={styles.connectArrow}>↗</Text></Text>}
        </Pressable>
        <View style={styles.authSwitchRow}>
          <Text style={styles.authSwitchText}>{registering ? 'Already part of the community?' : 'New around here?'}</Text>
          <Pressable onPress={() => { setMode(registering ? 'login' : 'register'); setError(''); }}>
            <Text style={styles.authSwitchAction}>{registering ? ' Sign in' : ' Create an account'}</Text>
          </Pressable>
        </View>
        {!isApiConfigured() ? <View style={styles.setupHint}><Text style={styles.setupHintText}>Connect your MongoDB API first. Follow README_MONGODB.md, then restart Expo.</Text></View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

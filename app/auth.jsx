import { Redirect } from 'expo-router';
import AuthScreen from '../src/screens/AuthScreen';
import LoadingScreen from '../src/screens/LoadingScreen';
import { useSession } from '../src/context/SessionContext';

export default function AuthRoute() {
  const { isReady, user } = useSession();
  if (!isReady) return <LoadingScreen />;
  if (user) return <Redirect href="/(tabs)/discover" />;
  return <AuthScreen />;
}

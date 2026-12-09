import { Redirect } from 'expo-router';
import LoadingScreen from '../src/screens/LoadingScreen';
import { useSession } from '../src/context/SessionContext';

export default function IndexRoute() {
  const { isReady, user } = useSession();
  if (!isReady) return <LoadingScreen />;
  return <Redirect href={user ? '/(tabs)/discover' : '/auth'} />;
}

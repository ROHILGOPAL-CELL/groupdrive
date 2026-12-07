import { Redirect } from 'expo-router';
import { useMobileGroupDrive } from '../src/lib/store-provider';

export default function IndexScreen() {
  const { isAuthenticated, store } = useMobileGroupDrive();
  const user = store.getCurrentUser();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!user.full_name || !user.purchase_timeline) {
    return <Redirect href="/(auth)/qualify" />;
  }

  return <Redirect href="/(tabs)/explore" />;
}

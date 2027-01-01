import { Redirect } from 'expo-router';
import { getRouteHref } from '../src/navigation/routes';

export default function HomeRoute() {
  return <Redirect href={getRouteHref({ name: 'home' })} />;
}

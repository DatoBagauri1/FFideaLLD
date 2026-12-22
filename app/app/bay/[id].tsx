import { useLocalSearchParams } from 'expo-router';
import { BaySheet } from '@/screens/sheets/BaySheet';

export default function BayRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BaySheet bayId={Number(id)} />;
}

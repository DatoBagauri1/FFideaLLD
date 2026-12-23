import { useLocalSearchParams } from 'expo-router';
import { HistorySheet } from '@/screens/sheets/HistorySheet';

export default function HistoryRoute() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  return <HistorySheet vehicleId={vehicleId} />;
}

import { FlashList } from '@shopify/flash-list';
import { useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

const DATA = Array.from({ length: 30 }, (_, i) => i + 1);
const GAP = 12;

export default function App() {
  const [run, setRun] = useState(0);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Swipe a list forward several cards, then swipe back. Look for a sudden jump toward the start.</Text>
      <Carousel key={`snap-${run}`} title="snapToInterval" snap />
      <Carousel key={`free-${run}`} title="No snapping" snap={false} />
      <Pressable onPress={() => setRun((n) => n + 1)} style={styles.reset}>
        <Text style={styles.resetText}>Reset</Text>
      </Pressable>
    </View>
  );
}

function Carousel({ title, snap }: { title: string; snap: boolean }) {
  const { width } = useWindowDimensions();
  const cardWidth = width - 48;
  const page = cardWidth + GAP;
  const [settled, setSettled] = useState([1]);

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const card = Math.round(event.nativeEvent.contentOffset.x / page) + 1;
    setSettled((cards) => (cards[cards.length - 1] === card ? cards : [...cards, card]));
  };

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
      <FlashList
        data={DATA}
        horizontal
        keyExtractor={(item) => String(item)}
        snapToInterval={snap ? page : undefined}
        decelerationRate={snap ? 'fast' : undefined}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        renderItem={({ item }) => (
          <View style={[styles.card, { width: cardWidth, backgroundColor: item % 2 ? '#e4572e' : '#2e86ab' }]}>
            <Text style={styles.cardText}>{item}</Text>
          </View>
        )}
      />
      <Text style={styles.status}>Settled on: {settled.join(' → ')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 56, backgroundColor: '#fff' },
  title: { fontSize: 16, paddingHorizontal: 16, marginBottom: 8 },
  section: { marginTop: 12 },
  heading: { fontSize: 18, fontWeight: '700', paddingHorizontal: 16, marginBottom: 6 },
  card: { height: 160, marginRight: GAP, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardText: { fontSize: 64, fontWeight: '700', color: '#fff' },
  status: { fontSize: 15, paddingHorizontal: 16, marginTop: 6 },
  reset: { alignSelf: 'flex-start', marginTop: 16, marginLeft: 16, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#222' },
  resetText: { color: '#fff', fontSize: 15 },
});

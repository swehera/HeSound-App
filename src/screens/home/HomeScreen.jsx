import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, RefreshControl} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {fetchTrending} from '@redux/slices/audioSlice';
import AudioCard from '@components/audio/AudioCard';
import {Loader} from '@components/common/Loader';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import useAuth from '@hooks/useAuth';
import useAudioPlayer from '@hooks/useAudioPlayer';
import audioService from '@services/audioService';
import {formatPlayCount} from '@utils/helpers';
import Config from '@config';

const HomeScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {user} = useAuth();
  const {trending} = useSelector(s => s.audio);
  const {playAudio} = useAudioPlayer();
  const [genres, setGenres] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchTrending());
    audioService.getGenres().then(r => setGenres(r.data.data?.slice(0, 8) || [])).catch(() => {});
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchTrending());
    setRefreshing(false);
  };

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good Morning' : greetingHour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}>

        {/* Hero */}
        <LinearGradient colors={[COLORS.backgroundSecondary, COLORS.background]} style={styles.hero}>
          <Text style={styles.greeting}>{greeting} 👋</Text>
          <Text style={styles.heroName}>{user?.name || 'Listener'}</Text>
          <Text style={styles.heroSub}>What are you listening to today?</Text>

          <TouchableOpacity style={styles.searchBar} onPress={() => navigation.navigate('Search')}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>Search audio, creators...</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Genres */}
        {genres.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Browse Genres</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreScroll}>
              {genres.map(g => (
                <TouchableOpacity
                  key={g.genre}
                  style={styles.genreChip}
                  onPress={() => navigation.navigate('Search', {initialQuery: g.genre, type: 'audio'})}>
                  <Text style={styles.genreText}>{g.genre}</Text>
                  <Text style={styles.genreCount}>{formatPlayCount(g.count)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Trending */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔥 Trending This Week</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Search')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {trending.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🎵</Text>
              <Text style={styles.emptyText}>No trending audio yet</Text>
            </View>
          ) : (
            trending.slice(0, 10).map(audio => (
              <AudioCard
                key={audio.id}
                audio={audio}
                onPress={playAudio}
              />
            ))
          )}
        </View>

        <View style={{height: 140}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  scroll: {flex: 1},
  hero: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING['2xl'],
  },
  greeting: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, fontWeight: '500'},
  heroName: {color: COLORS.text, fontSize: FONT_SIZES['3xl'], fontWeight: '800', marginTop: 2},
  heroSub: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginTop: 4, marginBottom: SPACING.xl},
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {fontSize: 16, marginRight: SPACING.sm},
  searchPlaceholder: {color: COLORS.textMuted, fontSize: FONT_SIZES.base},
  section: {paddingHorizontal: SPACING.base, marginBottom: SPACING.xl},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md},
  sectionTitle: {color: COLORS.text, fontSize: FONT_SIZES.lg, fontWeight: '700', marginBottom: SPACING.md},
  seeAll: {color: COLORS.primary, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  genreScroll: {paddingBottom: SPACING.sm, gap: SPACING.sm},
  genreChip: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    minWidth: 80,
  },
  genreText: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  genreCount: {color: COLORS.textMuted, fontSize: 10, marginTop: 1},
  emptyBox: {alignItems: 'center', paddingVertical: SPACING['2xl']},
  emptyEmoji: {fontSize: 40},
  emptyText: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginTop: SPACING.sm},
});

export default HomeScreen;

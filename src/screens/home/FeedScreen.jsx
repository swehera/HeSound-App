import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {SafeAreaView} from 'react-native-safe-area-context';
import {fetchFeed} from '@redux/slices/audioSlice';
import AudioCard from '@components/audio/AudioCard';
import {Loader} from '@components/common/Loader';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import useAudioPlayer from '@hooks/useAudioPlayer';
import useAuth from '@hooks/useAuth';

const SORT_TABS = [{label: 'Newest', value: 'newest'}, {label: 'Most Played', value: 'most_played'}];

const FeedScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {feed, feedLoading, feedPagination} = useSelector(s => s.audio);
  const {isUser, isCreator} = useAuth();
  const {playAudio} = useAudioPlayer();
  const [sort, setSort] = useState('newest');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isUser) dispatch(fetchFeed({sort, page: 1, limit: 20}));
  }, [sort, isUser]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchFeed({sort, page: 1, limit: 20}));
    setRefreshing(false);
  };

  if (isCreator) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.creatorMsg}>
          <Text style={styles.creatorEmoji}>🎙️</Text>
          <Text style={styles.creatorTitle}>Creator Mode</Text>
          <Text style={styles.creatorSub}>The feed is for listeners. Check your uploads in the Profile tab.</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={() => navigation.navigate('UploadAudio')}>
            <Text style={styles.uploadBtnText}>+ Upload Audio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Sort Tabs */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Feed</Text>
        <View style={styles.tabs}>
          {SORT_TABS.map(t => (
            <TouchableOpacity
              key={t.value}
              onPress={() => setSort(t.value)}
              style={[styles.tab, sort === t.value && styles.tabActive]}>
              <Text style={[styles.tabText, sort === t.value && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {feedLoading && feed.length === 0 ? (
        <Loader fullScreen text="Loading your feed..." />
      ) : feed.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🎵</Text>
          <Text style={styles.emptyTitle}>Your feed is empty</Text>
          <Text style={styles.emptySub}>Follow some creators to see their latest audio here</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Search')} style={styles.discoverBtn}>
            <Text style={styles.discoverText}>Discover Creators</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={feed}
          keyExtractor={i => i.id}
          contentContainerStyle={styles.list}
          renderItem={({item}) => <AudioCard audio={item} onPress={playAudio} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<View style={{height: 140}} />}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  header: {paddingHorizontal: SPACING.base, paddingTop: SPACING.base, paddingBottom: SPACING.sm},
  title: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '800', marginBottom: SPACING.md},
  tabs: {flexDirection: 'row', gap: SPACING.sm},
  tab: {
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundCard,
  },
  tabActive: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  tabText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  tabTextActive: {color: COLORS.white},
  list: {paddingHorizontal: SPACING.base, paddingTop: SPACING.md},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.xl},
  emptyEmoji: {fontSize: 56, marginBottom: SPACING.base},
  emptyTitle: {color: COLORS.text, fontSize: FONT_SIZES.xl, fontWeight: '700', marginBottom: SPACING.sm},
  emptySub: {color: COLORS.textMuted, fontSize: FONT_SIZES.base, textAlign: 'center', lineHeight: 22},
  discoverBtn: {
    marginTop: SPACING.xl, backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
  },
  discoverText: {color: COLORS.white, fontWeight: '700'},
  creatorMsg: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl},
  creatorEmoji: {fontSize: 56, marginBottom: SPACING.base},
  creatorTitle: {color: COLORS.text, fontSize: FONT_SIZES.xl, fontWeight: '700', marginBottom: SPACING.sm},
  creatorSub: {color: COLORS.textMuted, fontSize: FONT_SIZES.base, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.xl},
  uploadBtn: {backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.lg, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md},
  uploadBtnText: {color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.base},
});

export default FeedScreen;

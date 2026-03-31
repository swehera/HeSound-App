import React, {useState, useEffect, useRef} from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import audioService from '@services/audioService';
import AudioCard from '@components/audio/AudioCard';
import {Loader} from '@components/common/Loader';
import useAudioPlayer from '@hooks/useAudioPlayer';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {getInitials, formatPlayCount} from '@utils/helpers';
import Config from '@config';

const TYPE_TABS = [{label: 'All', v: 'all'}, {label: 'Audio', v: 'audio'}, {label: 'Creators', v: 'creator'}];

const SearchScreen = ({navigation, route}) => {
  const {playAudio} = useAudioPlayer();
  const [query, setQuery] = useState(route.params?.initialQuery || '');
  const [type, setType] = useState('all');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [genres, setGenres] = useState([]);
  const [trending, setTrending] = useState([]);
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    audioService.getGenres().then(r => setGenres(r.data.data?.slice(0, 12) || [])).catch(() => {});
    audioService.getTrending(8).then(r => setTrending(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (query.trim().length < 1) { setResults(null); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query, type), 400);
    return () => clearTimeout(debounceRef.current);
  }, [query, type]);

  const doSearch = async (q, t) => {
    setLoading(true);
    try {
      const res = await audioService.search({q, type: t, limit: 20});
      setResults(res.data.data);
    } catch {}
    finally { setLoading(false); }
  };

  const CreatorRow = ({item}) => {
    const avatarUri = item.avatarUrl ? `${Config.API_BASE_URL}${item.avatarUrl}` : null;
    return (
      <TouchableOpacity
        style={styles.creatorRow}
        onPress={() => navigation.navigate('CreatorProfile', {creatorId: item.id})}>
        <View style={styles.creatorAvatar}>
          {avatarUri ? <Image source={{uri: avatarUri}} style={styles.creatorAvatarImg} /> :
            <Text style={styles.creatorInitials}>{getInitials(item.name)}</Text>}
        </View>
        <View style={styles.creatorInfo}>
          <Text style={styles.creatorName}>{item.name}</Text>
          <Text style={styles.creatorMeta}>{item.followerCount} followers · {item.audioCount} tracks</Text>
        </View>
        <Text style={styles.arrowIcon}>›</Text>
      </TouchableOpacity>
    );
  };

  const EmptyState = () => (
    <View style={styles.discover}>
      {/* Genres */}
      <Text style={styles.discoverTitle}>🎸 Browse Genres</Text>
      <View style={styles.genreGrid}>
        {genres.map(g => (
          <TouchableOpacity key={g.genre} style={styles.genreChip} onPress={() => setQuery(g.genre)}>
            <Text style={styles.genreText}>{g.genre}</Text>
            <Text style={styles.genreCount}>{formatPlayCount(g.count)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Trending */}
      {trending.length > 0 && (
        <>
          <Text style={[styles.discoverTitle, {marginTop: SPACING.xl}]}>🔥 Trending</Text>
          {trending.map(a => (
            <AudioCard key={a.id} audio={a} onPress={playAudio} compact />
          ))}
        </>
      )}
    </View>
  );

  const renderAudios = (audios) => audios?.map(a => (
    <AudioCard key={a.id} audio={a} onPress={() => { playAudio(a); navigation.navigate('AudioDetails', {audioId: a.id}); }} />
  ));

  const renderCreators = (creators) => creators?.map(c => <CreatorRow key={c.id} item={c} />);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search audio, creators..."
          placeholderTextColor={COLORS.textMuted}
          autoFocus={!!route.params?.initialQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Type Tabs */}
      {query.length > 0 && (
        <View style={styles.tabs}>
          {TYPE_TABS.map(t => (
            <TouchableOpacity key={t.v} style={[styles.tab, type === t.v && styles.tabActive]} onPress={() => setType(t.v)}>
              <Text style={[styles.tabText, type === t.v && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Content */}
      <FlatList
        data={[1]}
        keyExtractor={() => 'main'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        renderItem={() => {
          if (loading) return <Loader text="Searching..." />;
          if (!results) return <EmptyState />;

          return (
            <View>
              {(type === 'all' || type === 'audio') && results.audios && (
                <View>
                  {type === 'all' && <Text style={styles.groupTitle}>Audio ({results.audios.total})</Text>}
                  {results.audios.items?.length === 0
                    ? <Text style={styles.noResults}>No audio found</Text>
                    : renderAudios(results.audios.items)}
                </View>
              )}
              {(type === 'all' || type === 'creator') && results.creators && (
                <View style={{marginTop: type === 'all' ? SPACING.xl : 0}}>
                  {type === 'all' && <Text style={styles.groupTitle}>Creators ({results.creators.total})</Text>}
                  {results.creators.items?.length === 0
                    ? <Text style={styles.noResults}>No creators found</Text>
                    : renderCreators(results.creators.items)}
                </View>
              )}
            </View>
          );
        }}
        ListFooterComponent={<View style={{height: 140}} />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.backgroundElevated, margin: SPACING.base,
    borderRadius: BORDER_RADIUS.xl, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: SPACING.base,
  },
  searchIcon: {fontSize: 16, marginRight: SPACING.sm},
  input: {flex: 1, color: COLORS.text, fontSize: FONT_SIZES.base, paddingVertical: SPACING.md},
  clearBtn: {padding: SPACING.sm},
  clearIcon: {color: COLORS.textMuted, fontSize: 14},
  tabs: {flexDirection: 'row', paddingHorizontal: SPACING.base, gap: SPACING.sm, marginBottom: SPACING.sm},
  tab: {
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundCard,
  },
  tabActive: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  tabText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  tabTextActive: {color: COLORS.white},
  content: {paddingHorizontal: SPACING.base},
  groupTitle: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '700', marginBottom: SPACING.md},
  noResults: {color: COLORS.textMuted, fontSize: FONT_SIZES.base, textAlign: 'center', paddingVertical: SPACING.xl},
  discover: {},
  discoverTitle: {color: COLORS.text, fontSize: FONT_SIZES.lg, fontWeight: '700', marginBottom: SPACING.md},
  genreGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm},
  genreChip: {
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.base, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  genreText: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  genreCount: {color: COLORS.textMuted, fontSize: 10},
  creatorRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  creatorAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  creatorAvatarImg: {width: '100%', height: '100%'},
  creatorInitials: {color: COLORS.white, fontWeight: '700'},
  creatorInfo: {flex: 1, marginLeft: SPACING.md},
  creatorName: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '600'},
  creatorMeta: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  arrowIcon: {color: COLORS.textMuted, fontSize: 22},
});

export default SearchScreen;

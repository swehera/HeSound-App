import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, Image, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import Header from '@components/common/Header';
import Button from '@components/common/Button';
import {Loader} from '@components/common/Loader';
import audioService from '@services/audioService';
import userService from '@services/userService';
import useAudioPlayer from '@hooks/useAudioPlayer';
import useAuth from '@hooks/useAuth';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {formatDuration, formatPlayCount, timeAgo, tagsToArray} from '@utils/helpers';
import Config from '@config';

const AudioDetailsScreen = ({route, navigation}) => {
  const {audioId} = route.params;
  const {playAudio, isPlaying, currentAudio} = useAudioPlayer();
  const {isUser, user} = useAuth();
  const [audio, setAudio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isCurrentlyPlaying = currentAudio?.id === audioId && isPlaying;
  const imageUri = audio?.imageUrl ? `${Config.API_BASE_URL}${audio.imageUrl}` : null;

  useEffect(() => {
    loadAudio();
  }, [audioId]);

  const loadAudio = async () => {
    setLoading(true);
    try {
      const res = await audioService.getAudio(audioId);
      setAudio(res.data.data);
      if (isUser) {
        const followRes = await userService.checkFollow(res.data.data.creatorId);
        setFollowing(followRes.data.data.following);
      }
    } catch {
      Toast.show({type: 'error', text1: 'Failed to load audio'});
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!isUser) return;
    setFollowLoading(true);
    try {
      if (following) {
        await userService.unfollow(audio.creatorId);
        setFollowing(false);
      } else {
        await userService.follow(audio.creatorId);
        setFollowing(true);
      }
    } catch (e) {
      Toast.show({type: 'error', text1: e?.response?.data?.message || 'Failed'});
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!audio) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <Header title="Audio" showBack />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Artwork */}
        <View style={styles.artWrap}>
          {imageUri ? (
            <Image source={{uri: imageUri}} style={styles.art} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.artPlaceholder}>
              <Text style={styles.artPlaceholderText}>🎵</Text>
            </LinearGradient>
          )}
        </View>

        <View style={styles.content}>
          {/* Title & meta */}
          <Text style={styles.title}>{audio.title}</Text>
          {audio.genre && <View style={styles.genrePill}><Text style={styles.genreText}>{audio.genre}</Text></View>}

          <View style={styles.metaRow}>
            <Text style={styles.metaItem}>▶ {formatPlayCount(audio.playCount)} plays</Text>
            {audio.duration && <Text style={styles.metaItem}>⏱ {formatDuration(audio.duration)}</Text>}
            <Text style={styles.metaItem}>{timeAgo(audio.createdAt)}</Text>
          </View>

          {/* Play button */}
          <Button
            title={isCurrentlyPlaying ? '⏸  Pause' : '▶  Play Now'}
            onPress={() => playAudio(audio)}
            style={styles.playBtn}
          />

          {/* Creator */}
          <TouchableOpacity
            style={styles.creatorCard}
            onPress={() => navigation.navigate('CreatorProfile', {creatorId: audio.creatorId})}>
            <View style={styles.creatorAvatar}>
              <Text style={styles.creatorInitial}>{audio.creatorName?.[0]?.toUpperCase()}</Text>
            </View>
            <View style={styles.creatorInfo}>
              <Text style={styles.creatorLabel}>Creator</Text>
              <Text style={styles.creatorName}>{audio.creatorName}</Text>
            </View>
            {isUser && (
              <Button
                title={following ? 'Following' : 'Follow'}
                variant={following ? 'outline' : 'primary'}
                size="sm"
                fullWidth={false}
                onPress={handleFollow}
                loading={followLoading}
              />
            )}
          </TouchableOpacity>

          {/* Description */}
          {audio.description && (
            <View style={styles.descBox}>
              <Text style={styles.descLabel}>About this track</Text>
              <Text style={styles.desc}>{audio.description}</Text>
            </View>
          )}

          {/* Tags */}
          {audio.tags && tagsToArray(audio.tags).length > 0 && (
            <View style={styles.tagsSection}>
              <Text style={styles.descLabel}>Tags</Text>
              <View style={styles.tagsRow}>
                {tagsToArray(audio.tags).map(tag => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
        <View style={{height: 140}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  artWrap: {width: '100%', height: 280, backgroundColor: COLORS.backgroundSecondary},
  art: {width: '100%', height: '100%'},
  artPlaceholder: {width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center'},
  artPlaceholderText: {fontSize: 80},
  content: {padding: SPACING.xl},
  title: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '800', marginBottom: SPACING.sm},
  genrePill: {alignSelf: 'flex-start', backgroundColor: COLORS.primary + '22', borderRadius: BORDER_RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 4, marginBottom: SPACING.sm},
  genreText: {color: COLORS.primary, fontSize: FONT_SIZES.xs, fontWeight: '700'},
  metaRow: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginBottom: SPACING.lg},
  metaItem: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm},
  playBtn: {marginBottom: SPACING.xl},
  creatorCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base, borderWidth: 1, borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  creatorAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  creatorInitial: {color: COLORS.white, fontSize: FONT_SIZES.lg, fontWeight: '700'},
  creatorInfo: {flex: 1, marginLeft: SPACING.md},
  creatorLabel: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},
  creatorName: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '600'},
  descBox: {marginBottom: SPACING.xl},
  descLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '700', marginBottom: SPACING.sm},
  desc: {color: COLORS.textSecondary, fontSize: FONT_SIZES.base, lineHeight: 24},
  tagsSection: {marginBottom: SPACING.xl},
  tagsRow: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm},
  tag: {backgroundColor: COLORS.backgroundElevated, borderRadius: BORDER_RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 5},
  tagText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.xs},
});

export default AudioDetailsScreen;

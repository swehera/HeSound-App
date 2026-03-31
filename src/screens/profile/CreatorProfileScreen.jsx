import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, FlatList, Image, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import Header from '@components/common/Header';
import Button from '@components/common/Button';
import AudioCard from '@components/audio/AudioCard';
import {Loader} from '@components/common/Loader';
import userService from '@services/userService';
import audioService from '@services/audioService';
import useAuth from '@hooks/useAuth';
import useAudioPlayer from '@hooks/useAudioPlayer';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {formatPlayCount, getInitials} from '@utils/helpers';
import Config from '@config';

const CreatorProfileScreen = ({route, navigation}) => {
  const {creatorId} = route.params;
  const {isUser} = useAuth();
  const {playAudio} = useAudioPlayer();
  const [creator, setCreator] = useState(null);
  const [audios, setAudios] = useState([]);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [creatorId]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [profileRes, audiosRes] = await Promise.all([
        userService.getCreatorProfile(creatorId),
        audioService.getByCreator(creatorId, {page: 1, limit: 20}),
      ]);
      setCreator(profileRes.data.data);
      setAudios(audiosRes.data.data || []);
      if (isUser) {
        const followRes = await userService.checkFollow(creatorId);
        setFollowing(followRes.data.data.following);
      }
    } catch {
      Toast.show({type: 'error', text1: 'Failed to load profile'});
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!isUser) return;
    setFollowLoading(true);
    try {
      if (following) {
        await userService.unfollow(creatorId);
        setFollowing(false);
        setCreator(p => ({...p, followerCount: p.followerCount - 1}));
      } else {
        await userService.follow(creatorId);
        setFollowing(true);
        setCreator(p => ({...p, followerCount: p.followerCount + 1}));
      }
    } catch (e) {
      Toast.show({type: 'error', text1: e?.response?.data?.message || 'Failed'});
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!creator) return null;

  const avatarUri = creator.avatarUrl ? `${Config.API_BASE_URL}${creator.avatarUrl}` : null;

  return (
    <SafeAreaView style={styles.safe}>
      <Header title="" showBack />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Banner */}
        <LinearGradient colors={[COLORS.primary + '44', COLORS.background]} style={styles.banner}>
          <View style={styles.avatarWrap}>
            {avatarUri ? (
              <Image source={{uri: avatarUri}} style={styles.avatar} />
            ) : (
              <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>{getInitials(creator.name)}</Text>
              </LinearGradient>
            )}
          </View>
          <Text style={styles.creatorName}>{creator.name}</Text>
          {creator.bio && <Text style={styles.bio}>{creator.bio}</Text>}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{formatPlayCount(creator.followerCount)}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{creator.audioCount}</Text>
              <Text style={styles.statLabel}>Tracks</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{formatPlayCount(creator.totalPlays)}</Text>
              <Text style={styles.statLabel}>Total Plays</Text>
            </View>
          </View>

          {isUser && (
            <Button
              title={following ? '✓ Following' : '+ Follow'}
              variant={following ? 'outline' : 'primary'}
              size="md"
              fullWidth={false}
              onPress={handleFollow}
              loading={followLoading}
              style={styles.followBtn}
            />
          )}
        </LinearGradient>

        {/* Tracks */}
        <View style={styles.tracksSection}>
          <Text style={styles.sectionTitle}>🎵 Tracks ({audios.length})</Text>
          {audios.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No published tracks yet</Text>
            </View>
          ) : (
            audios.map(audio => (
              <AudioCard
                key={audio.id}
                audio={audio}
                showCreator={false}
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
  banner: {alignItems: 'center', paddingTop: SPACING.xl, paddingBottom: SPACING['2xl'], paddingHorizontal: SPACING.xl},
  avatarWrap: {marginBottom: SPACING.md},
  avatar: {width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: COLORS.primary},
  avatarPlaceholder: {width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center'},
  avatarInitials: {color: COLORS.white, fontSize: FONT_SIZES['3xl'], fontWeight: '700'},
  creatorName: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '800', marginBottom: SPACING.sm},
  bio: {color: COLORS.textSecondary, fontSize: FONT_SIZES.base, textAlign: 'center', lineHeight: 22, marginBottom: SPACING.lg},
  statsRow: {flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xl},
  stat: {flex: 1, alignItems: 'center'},
  statValue: {color: COLORS.text, fontSize: FONT_SIZES.xl, fontWeight: '800'},
  statLabel: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  statDivider: {width: 1, height: 32, backgroundColor: COLORS.border},
  followBtn: {minWidth: 140},
  tracksSection: {padding: SPACING.base},
  sectionTitle: {color: COLORS.text, fontSize: FONT_SIZES.lg, fontWeight: '700', marginBottom: SPACING.md},
  empty: {alignItems: 'center', paddingVertical: SPACING['2xl']},
  emptyText: {color: COLORS.textMuted, fontSize: FONT_SIZES.base},
});

export default CreatorProfileScreen;

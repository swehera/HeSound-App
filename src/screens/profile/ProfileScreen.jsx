import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {launchImageLibrary} from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import {useDispatch} from 'react-redux';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import AudioCard from '@components/audio/AudioCard';
import {Loader} from '@components/common/Loader';
import useAuth from '@hooks/useAuth';
import useAudioPlayer from '@hooks/useAudioPlayer';
import userService from '@services/userService';
import audioService from '@services/audioService';
import {logoutUser} from '@redux/slices/authSlice';
import {fetchMyAudios, deleteAudio} from '@redux/slices/audioSlice';
import {useSelector} from 'react-redux';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {formatPlayCount, getInitials} from '@utils/helpers';
import Config from '@config';

const ProfileScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {user, isCreator, isUser, isAdmin} = useAuth();
  const {myAudios, loading: audiosLoading} = useSelector(s => s.audio);
  const {playAudio} = useAudioPlayer();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({name: '', bio: ''});
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadProfile();
    if (isCreator) {
      dispatch(fetchMyAudios({page: 1, limit: 50}));
      loadStats();
    }
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      if (isCreator) {
        const res = await userService.getMyCreatorProfile();
        setProfile(res.data.data);
        setEditForm({name: res.data.data.name, bio: res.data.data.bio || ''});
      } else if (isUser) {
        const res = await userService.getUserProfile();
        setProfile(res.data.data);
        setEditForm({name: res.data.data.name, bio: res.data.data.bio || ''});
      }
    } catch {}
    finally { setLoading(false); }
  };

  const loadStats = async () => {
    try {
      const res = await audioService.getCreatorStats();
      setStats(res.data.data);
    } catch {}
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    if (isCreator) {
      dispatch(fetchMyAudios({page: 1, limit: 50}));
      await loadStats();
    }
    setRefreshing(false);
  };

  const pickAvatar = async () => {
    const result = await launchImageLibrary({mediaType: 'photo', quality: 0.8, maxWidth: 512, maxHeight: 512});
    if (result.assets?.[0]) setAvatarFile(result.assets[0]);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', editForm.name.trim());
      fd.append('bio', editForm.bio.trim());
      if (avatarFile) {
        fd.append('avatar', {uri: avatarFile.uri, type: avatarFile.type, name: avatarFile.fileName || 'avatar.jpg'});
      }
      if (isCreator) await userService.updateCreatorProfile(fd);
      else await userService.updateUserProfile(fd);

      Toast.show({type: 'success', text1: 'Profile updated!'});
      setEditing(false);
      setAvatarFile(null);
      loadProfile();
    } catch (e) {
      Toast.show({type: 'error', text1: e?.response?.data?.message || 'Update failed'});
    } finally { setSaving(false); }
  };

  const handleDeleteAudio = (audio) => {
    Alert.alert('Delete Audio', `Delete "${audio.title}"? This cannot be undone.`, [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: async () => {
        const result = await dispatch(deleteAudio(audio.id));
        if (!result.error) Toast.show({type: 'success', text1: 'Audio deleted'});
        else Toast.show({type: 'error', text1: 'Delete failed'});
      }},
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Log Out', style: 'destructive', onPress: () => dispatch(logoutUser())},
    ]);
  };

  if (loading) return <Loader fullScreen />;

  const avatarUri = profile?.avatarUrl ? `${Config.API_BASE_URL}${profile.avatarUrl}` : null;
  const displayAvatar = avatarFile?.uri || avatarUri;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}>

        {/* Profile Header */}
        <LinearGradient colors={[COLORS.backgroundSecondary, COLORS.background]} style={styles.header}>
          <TouchableOpacity onPress={editing ? pickAvatar : undefined} style={styles.avatarWrap}>
            {displayAvatar ? (
              <Image source={{uri: displayAvatar}} style={styles.avatar} />
            ) : (
              <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>
              </LinearGradient>
            )}
            {editing && (
              <View style={styles.editAvatarOverlay}>
                <Text style={styles.editAvatarText}>📷</Text>
              </View>
            )}
          </TouchableOpacity>

          {editing ? (
            <View style={styles.editForm}>
              <Input
                value={editForm.name}
                onChangeText={v => setEditForm(p => ({...p, name: v}))}
                placeholder="Your name"
                style={styles.editInput}
              />
              <Input
                value={editForm.bio}
                onChangeText={v => setEditForm(p => ({...p, bio: v}))}
                placeholder="Write a bio..."
                multiline
                numberOfLines={3}
                style={styles.editInput}
              />
              <View style={styles.editActions}>
                <Button title="Save" onPress={saveProfile} loading={saving} size="sm" fullWidth={false} style={{minWidth: 100}} />
                <Button title="Cancel" variant="ghost" onPress={() => setEditing(false)} size="sm" fullWidth={false} />
              </View>
            </View>
          ) : (
            <>
              <Text style={styles.name}>{profile?.name || user?.name}</Text>
              <Text style={styles.email}>{user?.email}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{isAdmin ? '🛡️ Admin' : isCreator ? '🎙️ Creator' : '🎧 Listener'}</Text>
              </View>
              {profile?.bio && <Text style={styles.bio}>{profile.bio}</Text>}
            </>
          )}

          {!editing && (
            <View style={styles.headerActions}>
              {!isAdmin && <Button title="Edit Profile" variant="outline" size="sm" fullWidth={false} onPress={() => setEditing(true)} />}
              {isAdmin && <Button title="Admin Dashboard" size="sm" fullWidth={false} onPress={() => navigation.navigate('Dashboard')} />}
            </View>
          )}
        </LinearGradient>

        {/* Creator Stats */}
        {isCreator && stats && (
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{formatPlayCount(parseInt(stats.total_plays) || 0)}</Text>
              <Text style={styles.statLabel}>Total Plays</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{profile?.followerCount || 0}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{myAudios.length}</Text>
              <Text style={styles.statLabel}>Tracks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{formatPlayCount(parseInt(stats.plays_today) || 0)}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
          </View>
        )}

        {/* Creator Audios */}
        {isCreator && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Tracks ({myAudios.length})</Text>
              <Button title="+ Upload" size="sm" fullWidth={false} onPress={() => navigation.navigate('UploadAudio')} />
            </View>
            {audiosLoading ? <Loader /> : myAudios.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>🎵</Text>
                <Text style={styles.emptyText}>No tracks yet. Upload your first!</Text>
              </View>
            ) : (
              myAudios.map(audio => (
                <AudioCard
                  key={audio.id}
                  audio={audio}
                  showCreator={false}
                  onPress={playAudio}
                  onMorePress={() => Alert.alert(audio.title, 'Choose action', [
                    {text: 'Delete', style: 'destructive', onPress: () => handleDeleteAudio(audio)},
                    {text: 'Cancel', style: 'cancel'},
                  ])}
                />
              ))
            )}
          </View>
        )}

        {/* Followers (creator) */}
        {isCreator && (
          <TouchableOpacity style={styles.followersLink} onPress={() => {}}>
            <Text style={styles.followersLinkText}>View Followers ({profile?.followerCount || 0})</Text>
          </TouchableOpacity>
        )}

        {/* Following (user) */}
        {isUser && (
          <TouchableOpacity style={styles.followersLink} onPress={() => navigation.navigate('Search', {showFollowing: true})}>
            <Text style={styles.followersLinkText}>Creators I Follow</Text>
          </TouchableOpacity>
        )}

        {/* Logout */}
        <View style={styles.logoutSection}>
          <Button title="Log Out" variant="outline" onPress={handleLogout} style={styles.logoutBtn} />
        </View>

        <View style={{height: 140}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  header: {alignItems: 'center', paddingTop: SPACING.xl, paddingBottom: SPACING['2xl'], paddingHorizontal: SPACING.xl},
  avatarWrap: {marginBottom: SPACING.base, position: 'relative'},
  avatar: {width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: COLORS.primary},
  avatarPlaceholder: {width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center'},
  avatarInitials: {color: COLORS.white, fontSize: FONT_SIZES['3xl'], fontWeight: '700'},
  editAvatarOverlay: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  editAvatarText: {fontSize: 14},
  name: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '800'},
  email: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginTop: 4},
  roleBadge: {
    backgroundColor: COLORS.primary + '22', borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md, paddingVertical: 4, marginTop: SPACING.sm,
  },
  roleText: {color: COLORS.primary, fontSize: FONT_SIZES.xs, fontWeight: '700'},
  bio: {color: COLORS.textSecondary, textAlign: 'center', fontSize: FONT_SIZES.sm, marginTop: SPACING.sm, lineHeight: 20},
  headerActions: {marginTop: SPACING.lg, flexDirection: 'row', gap: SPACING.sm},
  editForm: {width: '100%', marginTop: SPACING.md},
  editInput: {marginBottom: SPACING.sm},
  editActions: {flexDirection: 'row', gap: SPACING.sm, justifyContent: 'center'},
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: SPACING.base, gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1, minWidth: '22%',
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  statValue: {color: COLORS.text, fontSize: FONT_SIZES.xl, fontWeight: '800'},
  statLabel: {color: COLORS.textMuted, fontSize: 10, marginTop: 2},
  section: {paddingHorizontal: SPACING.base, marginBottom: SPACING.xl},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md},
  sectionTitle: {color: COLORS.text, fontSize: FONT_SIZES.lg, fontWeight: '700'},
  empty: {alignItems: 'center', paddingVertical: SPACING['2xl']},
  emptyEmoji: {fontSize: 40},
  emptyText: {color: COLORS.textMuted, marginTop: SPACING.sm, fontSize: FONT_SIZES.base},
  followersLink: {
    marginHorizontal: SPACING.base, marginBottom: SPACING.base,
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center',
  },
  followersLinkText: {color: COLORS.primary, fontWeight: '700', fontSize: FONT_SIZES.base},
  logoutSection: {paddingHorizontal: SPACING.base, marginTop: SPACING.lg},
  logoutBtn: {borderColor: COLORS.error},
});

export default ProfileScreen;

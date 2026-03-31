import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, FlatList, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '@components/common/Header';
import Button from '@components/common/Button';
import {Loader} from '@components/common/Loader';
import userService from '@services/userService';
import audioService from '@services/audioService';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {formatPlayCount, timeAgo, truncateText} from '@utils/helpers';

const TAB_ITEMS = ['Overview', 'Users', 'Creators', 'Top 100'];

const StatCard = ({emoji, label, value, color}) => (
  <View style={[styles.statCard, {borderTopColor: color}]}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const DashboardScreen = ({navigation}) => {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [creators, setCreators] = useState([]);
  const [topAudios, setTopAudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (tab === 'Users' && users.length === 0) loadUsers();
    if (tab === 'Creators' && creators.length === 0) loadCreators();
    if (tab === 'Top 100' && topAudios.length === 0) loadTop100();
  }, [tab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await userService.getAdminDashboard();
      setStats(res.data.data);
    } catch {}
    finally { setLoading(false); }
  };

  const loadUsers = async () => {
    try {
      const res = await userService.getAllUsers({page: 1, limit: 50});
      setUsers(res.data.data || []);
    } catch {}
  };

  const loadCreators = async () => {
    try {
      const res = await userService.getAllAdminCreators({page: 1, limit: 50});
      setCreators(res.data.data || []);
    } catch {}
  };

  const loadTop100 = async () => {
    try {
      const res = await audioService.getTopAudios();
      setTopAudios(res.data.data || []);
    } catch {}
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleToggleStatus = async (accountId, isActive) => {
    Alert.alert(
      isActive ? 'Deactivate Account' : 'Activate Account',
      `Are you sure?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Confirm', onPress: async () => {
          try {
            await userService.toggleAccountStatus(accountId);
            loadUsers(); loadCreators();
          } catch {}
        }},
      ]
    );
  };

  if (loading) return <Loader fullScreen />;

  const OverviewTab = () => (
    <ScrollView contentContainerStyle={styles.overviewScroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}>
      <View style={styles.statsGrid}>
        <StatCard emoji="🎧" label="Total Users" value={stats?.totalUsers ?? 0} color={COLORS.info} />
        <StatCard emoji="🎙️" label="Creators" value={stats?.totalCreators ?? 0} color={COLORS.primary} />
        <StatCard emoji="🎵" label="Audios" value={stats?.totalPublishedAudios ?? 0} color={COLORS.success} />
        <StatCard emoji="▶️" label="Total Plays" value={formatPlayCount(stats?.totalPlays ?? 0)} color={COLORS.secondary} />
        <StatCard emoji="👥" label="Follows" value={stats?.totalFollows ?? 0} color={COLORS.warning} />
      </View>

      {stats?.recentActivity?.length > 0 && (
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {stats.recentActivity.slice(0, 10).map((a, i) => (
            <View key={i} style={styles.activityItem}>
              <Text style={styles.activityIcon}>
                {a.type === 'new_user' ? '👤' : a.type === 'new_creator' ? '🎙️' : '🎵'}
              </Text>
              <View style={styles.activityInfo}>
                <Text style={styles.activityText}>{truncateText(a.name, 40)}</Text>
                <Text style={styles.activityTime}>{timeAgo(a.created_at)}</Text>
              </View>
              <Text style={styles.activityType}>
                {a.type === 'new_user' ? 'New User' : a.type === 'new_creator' ? 'New Creator' : 'New Audio'}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );

  const UsersTab = () => (
    <FlatList
      data={users}
      keyExtractor={i => i.id}
      contentContainerStyle={styles.list}
      renderItem={({item}) => (
        <View style={styles.listCard}>
          <View style={styles.listAvatar}>
            <Text style={styles.listAvatarText}>{item.name?.[0]?.toUpperCase()}</Text>
          </View>
          <View style={styles.listInfo}>
            <Text style={styles.listName}>{item.name}</Text>
            <Text style={styles.listEmail}>{item.email}</Text>
            <Text style={styles.listMeta}>{item.following_count} following</Text>
          </View>
          <TouchableOpacity
            style={[styles.statusBadge, !item.is_active && styles.statusBadgeInactive]}
            onPress={() => handleToggleStatus(item.account_id || item.id, item.is_active)}>
            <Text style={styles.statusText}>{item.is_active ? 'Active' : 'Inactive'}</Text>
          </TouchableOpacity>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No users found</Text>}
    />
  );

  const CreatorsTab = () => (
    <FlatList
      data={creators}
      keyExtractor={i => i.id}
      contentContainerStyle={styles.list}
      renderItem={({item}) => (
        <View style={styles.listCard}>
          <View style={[styles.listAvatar, {backgroundColor: COLORS.secondary}]}>
            <Text style={styles.listAvatarText}>{item.name?.[0]?.toUpperCase()}</Text>
          </View>
          <View style={styles.listInfo}>
            <Text style={styles.listName}>{item.name}</Text>
            <Text style={styles.listEmail}>{item.email}</Text>
            <Text style={styles.listMeta}>{item.follower_count} followers · {item.audio_count} tracks · {formatPlayCount(item.total_plays)} plays</Text>
          </View>
          <TouchableOpacity
            style={[styles.statusBadge, !item.is_active && styles.statusBadgeInactive]}
            onPress={() => handleToggleStatus(item.account_id || item.id, item.is_active)}>
            <Text style={styles.statusText}>{item.is_active ? 'Active' : 'Inactive'}</Text>
          </TouchableOpacity>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No creators found</Text>}
    />
  );

  const Top100Tab = () => (
    <FlatList
      data={topAudios}
      keyExtractor={i => i.id}
      contentContainerStyle={styles.list}
      renderItem={({item, index}) => (
        <View style={styles.top100Item}>
          <Text style={[styles.rankNum, index < 3 && styles.rankNumTop]}>{item.rank ?? index + 1}</Text>
          <View style={styles.listInfo}>
            <Text style={styles.listName} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.listEmail}>{item.creatorName}</Text>
            {item.genre && <Text style={styles.genreTag}>{item.genre}</Text>}
          </View>
          <View style={styles.playsWrap}>
            <Text style={styles.playsValue}>{formatPlayCount(item.playCount)}</Text>
            <Text style={styles.playsLabel}>plays</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No data yet</Text>}
    />
  );

  return (
    <SafeAreaView style={styles.safe}>
      <Header title="Admin Dashboard" showBack />
      <View style={styles.tabs}>
        {TAB_ITEMS.map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.flex}>
        {tab === 'Overview' && <OverviewTab />}
        {tab === 'Users' && <UsersTab />}
        {tab === 'Creators' && <CreatorsTab />}
        {tab === 'Top 100' && <Top100Tab />}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  flex: {flex: 1},
  tabs: {
    flexDirection: 'row', paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm, gap: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  tab: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
  },
  tabActive: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  tabText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.xs, fontWeight: '600'},
  tabTextActive: {color: COLORS.white},
  overviewScroll: {padding: SPACING.base},
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl},
  statCard: {
    flex: 1, minWidth: '45%',
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base, alignItems: 'center',
    borderTopWidth: 3, borderWidth: 1, borderColor: COLORS.border,
  },
  statEmoji: {fontSize: 24, marginBottom: 4},
  statValue: {fontSize: FONT_SIZES.xl, fontWeight: '800'},
  statLabel: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  activitySection: {marginTop: SPACING.lg},
  sectionTitle: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '700', marginBottom: SPACING.md},
  activityItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  activityIcon: {fontSize: 20, marginRight: SPACING.sm},
  activityInfo: {flex: 1},
  activityText: {color: COLORS.text, fontSize: FONT_SIZES.sm},
  activityTime: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},
  activityType: {color: COLORS.textMuted, fontSize: 10},
  list: {padding: SPACING.base},
  listCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  listAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  listAvatarText: {color: COLORS.white, fontSize: FONT_SIZES.base, fontWeight: '700'},
  listInfo: {flex: 1, marginLeft: SPACING.md},
  listName: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '700'},
  listEmail: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},
  listMeta: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  statusBadge: {backgroundColor: COLORS.success + '22', borderRadius: BORDER_RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 4},
  statusBadgeInactive: {backgroundColor: COLORS.error + '22'},
  statusText: {color: COLORS.success, fontSize: 10, fontWeight: '700'},
  top100Item: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  rankNum: {
    width: 36, textAlign: 'center', color: COLORS.textMuted,
    fontSize: FONT_SIZES.base, fontWeight: '700',
  },
  rankNumTop: {color: COLORS.warning, fontSize: FONT_SIZES.lg},
  genreTag: {color: COLORS.primary, fontSize: 10},
  playsWrap: {alignItems: 'flex-end'},
  playsValue: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '700'},
  playsLabel: {color: COLORS.textMuted, fontSize: 10},
  empty: {color: COLORS.textMuted, textAlign: 'center', padding: SPACING['2xl']},
});

export default DashboardScreen;

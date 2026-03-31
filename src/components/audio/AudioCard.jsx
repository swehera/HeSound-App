import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS} from '@styles/theme';
import {formatDuration, formatPlayCount, timeAgo, getInitials} from '@utils/helpers';
import Config from '@config';

const AudioCard = ({audio, onPress, onMorePress, showCreator = true, compact = false}) => {
  const imageUri = audio?.imageUrl ? `${Config.API_BASE_URL}${audio.imageUrl}` : null;

  const Artwork = () => (
    <View style={[styles.artwork, compact && styles.artworkCompact]}>
      {imageUri ? (
        <Image source={{uri: imageUri}} style={styles.artworkImg} resizeMode="cover" />
      ) : (
        <View style={[styles.artworkPlaceholder, compact && styles.artworkCompact]}>
          <Text style={styles.artworkEmoji}>🎵</Text>
        </View>
      )}
    </View>
  );

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactCard} onPress={() => onPress?.(audio)} activeOpacity={0.8}>
        <Artwork />
        <View style={styles.compactInfo}>
          <Text style={styles.compactTitle} numberOfLines={1}>{audio.title}</Text>
          <Text style={styles.compactMeta} numberOfLines={1}>{audio.creatorName}</Text>
        </View>
        <Text style={styles.plays}>{formatPlayCount(audio.playCount)}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress?.(audio)} activeOpacity={0.85}>
      <Artwork />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{audio.title}</Text>
        {showCreator && (
          <View style={styles.creatorRow}>
            <View style={styles.creatorAvatar}>
              <Text style={styles.creatorInitial}>{getInitials(audio.creatorName)}</Text>
            </View>
            <Text style={styles.creatorName} numberOfLines={1}>{audio.creatorName}</Text>
          </View>
        )}
        <View style={styles.meta}>
          {audio.genre && (
            <View style={styles.genrePill}>
              <Text style={styles.genreText}>{audio.genre}</Text>
            </View>
          )}
          <Text style={styles.metaText}>▶ {formatPlayCount(audio.playCount)}</Text>
          {audio.duration && <Text style={styles.metaText}>⏱ {formatDuration(audio.duration)}</Text>}
          <Text style={styles.metaText}>{timeAgo(audio.createdAt)}</Text>
        </View>
      </View>
      {onMorePress && (
        <TouchableOpacity onPress={() => onMorePress?.(audio)} style={styles.moreBtn} hitSlop={{top:8,bottom:8,left:8,right:8}}>
          <Text style={styles.moreDots}>⋯</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  artwork: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundElevated,
  },
  artworkImg: {width: '100%', height: '100%'},
  artworkPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkEmoji: {fontSize: 28},
  info: {flex: 1, marginLeft: SPACING.md, justifyContent: 'space-between'},
  title: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '600', lineHeight: 20},
  creatorRow: {flexDirection: 'row', alignItems: 'center', marginTop: 4},
  creatorAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
  },
  creatorInitial: {color: COLORS.white, fontSize: 8, fontWeight: '700'},
  creatorName: {color: COLORS.primaryLight, fontSize: FONT_SIZES.xs, fontWeight: '500'},
  meta: {flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6, alignItems: 'center'},
  metaText: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},
  genrePill: {
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  genreText: {color: COLORS.primary, fontSize: 10, fontWeight: '600'},
  moreBtn: {padding: SPACING.xs, marginLeft: 4},
  moreDots: {color: COLORS.textMuted, fontSize: 20, fontWeight: '700'},
  // Compact
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  artworkCompact: {width: 48, height: 48, borderRadius: BORDER_RADIUS.sm},
  compactInfo: {flex: 1, marginLeft: SPACING.md},
  compactTitle: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  compactMeta: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  plays: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginLeft: SPACING.sm},
});

export default AudioCard;

import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  Dimensions,
} from 'react-native';
import {useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, SPACING, BORDER_RADIUS, FONT_SIZES} from '@styles/theme';
import ProgressBar from './ProgressBar';
import useAudioPlayer from '@hooks/useAudioPlayer';
import {formatDuration, getInitials} from '@utils/helpers';
import Config from '@config';

const {width} = Dimensions.get('window');
const ART_SIZE = width - 80;

const AudioPlayer = () => {
  const {currentAudio, playerVisible} = useSelector(s => s.audio);
  const {isPlaying, isLoading, progress, togglePlay, seekTo, stopPlayer, skipForward, skipBackward} = useAudioPlayer();
  const [expanded, setExpanded] = useState(false);

  if (!playerVisible || !currentAudio) return null;

  const imageUri = currentAudio?.imageUrl
    ? `${Config.API_BASE_URL}${currentAudio.imageUrl}`
    : null;

  const MiniPlayer = () => (
    <TouchableOpacity style={styles.mini} onPress={() => setExpanded(true)} activeOpacity={0.95}>
      <LinearGradient colors={[COLORS.backgroundCard, COLORS.surface]} style={styles.miniGradient}>
        <View style={styles.miniLeft}>
          {imageUri ? (
            <Image source={{uri: imageUri}} style={styles.miniArt} />
          ) : (
            <View style={styles.miniArtPlaceholder}>
              <Text style={styles.miniArtEmoji}>🎵</Text>
            </View>
          )}
          <View style={styles.miniInfo}>
            <Text style={styles.miniTitle} numberOfLines={1}>{currentAudio.title}</Text>
            <Text style={styles.miniCreator} numberOfLines={1}>{currentAudio.creatorName}</Text>
          </View>
        </View>
        <View style={styles.miniControls}>
          <TouchableOpacity onPress={togglePlay} style={styles.miniPlayBtn}>
            <Text style={styles.miniPlayIcon}>{isLoading ? '⏳' : isPlaying ? '⏸' : '▶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={stopPlayer} style={styles.miniCloseBtn}>
            <Text style={styles.miniCloseIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
      <ProgressBar
        value={progress.position}
        maximumValue={progress.duration || 1}
        minimumTrackTintColor={COLORS.primary}
      />
    </TouchableOpacity>
  );

  const FullPlayer = () => (
    <Modal visible={expanded} animationType="slide" transparent={false} onRequestClose={() => setExpanded(false)}>
      <LinearGradient colors={[COLORS.backgroundSecondary, COLORS.background]} style={styles.fullScreen}>

        {/* Header */}
        <View style={styles.fullHeader}>
          <TouchableOpacity onPress={() => setExpanded(false)} style={styles.downBtn}>
            <Text style={styles.downIcon}>⌄</Text>
          </TouchableOpacity>
          <Text style={styles.nowPlaying}>NOW PLAYING</Text>
          <View style={styles.headerPlaceholder} />
        </View>

        {/* Artwork — shadow on View wrapper, NOT on Image */}
        <View style={styles.artContainer}>
          {imageUri ? (
            <View style={styles.fullArtShadowWrap}>
              <Image source={{uri: imageUri}} style={styles.fullArt} resizeMode="cover" />
            </View>
          ) : (
            <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.fullArtPlaceholder}>
              <Text style={styles.artPlaceholderText}>{getInitials(currentAudio.creatorName)}</Text>
            </LinearGradient>
          )}
        </View>

        {/* Info */}
        <View style={styles.fullInfo}>
          <Text style={styles.fullTitle} numberOfLines={2}>{currentAudio.title}</Text>
          <Text style={styles.fullCreator}>{currentAudio.creatorName}</Text>
          {currentAudio.genre && <Text style={styles.fullGenre}>{currentAudio.genre}</Text>}
        </View>

        {/* Progress */}
        <View style={styles.progressSection}>
          <ProgressBar
            value={progress.position}
            maximumValue={progress.duration || 1}
            onSlidingComplete={seekTo}
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatDuration(progress.position)}</Text>
            <Text style={styles.timeText}>{formatDuration(progress.duration)}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={skipBackward} style={styles.controlBtn}>
            <Text style={styles.controlIcon}>⏮</Text>
            <Text style={styles.controlLabel}>10s</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={togglePlay} style={styles.playBtnWrap}>
            <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.playBtnInner}>
              <Text style={styles.playIcon}>{isLoading ? '⏳' : isPlaying ? '⏸' : '▶'}</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={skipForward} style={styles.controlBtn}>
            <Text style={styles.controlIcon}>⏭</Text>
            <Text style={styles.controlLabel}>10s</Text>
          </TouchableOpacity>
        </View>

        {/* Stop */}
        <TouchableOpacity onPress={() => {stopPlayer(); setExpanded(false);}} style={styles.stopBtn}>
          <Text style={styles.stopText}>■ Stop</Text>
        </TouchableOpacity>

      </LinearGradient>
    </Modal>
  );

  return (
    <>
      <MiniPlayer />
      <FullPlayer />
    </>
  );
};

const styles = StyleSheet.create({
  // Mini
  mini: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    zIndex: 999,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  miniGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    justifyContent: 'space-between',
  },
  miniLeft: {flexDirection: 'row', alignItems: 'center', flex: 1},
  miniArt: {width: 44, height: 44, borderRadius: 8},
  miniArtPlaceholder: {
    width: 44, height: 44, borderRadius: 8,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
  },
  miniArtEmoji: {fontSize: 16},
  miniInfo: {flex: 1, marginLeft: SPACING.md},
  miniTitle: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  miniCreator: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  miniControls: {flexDirection: 'row', alignItems: 'center', gap: 8},
  miniPlayBtn: {padding: 8},
  miniPlayIcon: {fontSize: 22, color: COLORS.primary},
  miniCloseBtn: {padding: 8},
  miniCloseIcon: {fontSize: 16, color: COLORS.textMuted},

  // Full
  fullScreen: {flex: 1, paddingTop: 50},
  fullHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl,
  },
  downBtn: {padding: SPACING.sm},
  downIcon: {color: COLORS.text, fontSize: 32, lineHeight: 32},
  nowPlaying: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, letterSpacing: 2, fontWeight: '700'},
  headerPlaceholder: {width: 40},
  artContainer: {alignItems: 'center', paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl},

  // ✅ elevation & shadow on View — valid
  fullArtShadowWrap: {
    width: ART_SIZE,
    height: ART_SIZE,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    elevation: 16,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  // ✅ Image has NO elevation or shadow props
  fullArt: {
    width: ART_SIZE,
    height: ART_SIZE,
  },

  fullArtPlaceholder: {
    width: ART_SIZE, height: ART_SIZE,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center', justifyContent: 'center',
    elevation: 16,
  },
  artPlaceholderText: {color: COLORS.white, fontSize: 80, fontWeight: '700'},

  fullInfo: {paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg},
  fullTitle: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '700', lineHeight: 32},
  fullCreator: {color: COLORS.primary, fontSize: FONT_SIZES.base, fontWeight: '500', marginTop: 4},
  fullGenre: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginTop: 4},

  progressSection: {paddingHorizontal: SPACING.xl, marginBottom: SPACING.md},
  timeRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: -4},
  timeText: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},

  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 32, paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl,
  },
  controlBtn: {alignItems: 'center'},
  controlIcon: {fontSize: 28, color: COLORS.text},
  controlLabel: {color: COLORS.textMuted, fontSize: 10, marginTop: 2},

  // ✅ shadow on View wrapper around LinearGradient — valid
  playBtnWrap: {
    borderRadius: 40,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  playBtnInner: {width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center'},
  playIcon: {fontSize: 28, color: COLORS.white},

  stopBtn: {alignSelf: 'center', paddingVertical: SPACING.sm, paddingHorizontal: SPACING.xl},
  stopText: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm},
});

export default AudioPlayer;

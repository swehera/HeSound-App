import {useState, useEffect, useCallback, useRef} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import TrackPlayer, {
  State,
  Event,
  usePlaybackState,
  useProgress,
  useTrackPlayerEvents,
} from 'react-native-track-player';
import {setIsPlaying, setCurrentAudio, clearCurrentAudio} from '@redux/slices/audioSlice';
import audioService from '@services/audioService';

const useAudioPlayer = () => {
  const dispatch = useDispatch();
  const {currentAudio, isPlaying} = useSelector(s => s.audio);
  const playbackState = usePlaybackState();
  const progress = useProgress();
  const [isLoading, setIsLoading] = useState(false);
  const playedRef = useRef(false);

  useTrackPlayerEvents([Event.PlaybackState, Event.PlaybackError], async (event) => {
    if (event.type === Event.PlaybackState) {
      dispatch(setIsPlaying(event.state === State.Playing));
    }
    if (event.type === Event.PlaybackError) {
      console.warn('TrackPlayer error:', event.message);
      setIsLoading(false);
    }
  });

  const playAudio = useCallback(async (audio) => {
    try {
      setIsLoading(true);
      playedRef.current = false;
      await TrackPlayer.reset();

      const streamUrl = audioService.getStreamUrl(audio.id);

      await TrackPlayer.add({
        id: audio.id,
        url: streamUrl,
        title: audio.title,
        artist: audio.creatorName,
        artwork: audio.imageUrl
          ? `${require('@config').default.API_BASE_URL}${audio.imageUrl}`
          : undefined,
        duration: audio.duration,
      });

      await TrackPlayer.play();
      dispatch(setCurrentAudio(audio));

      // Record play (fire and forget)
      if (!playedRef.current) {
        playedRef.current = true;
        audioService.recordPlay(audio.id).catch(() => {});
      }
    } catch (err) {
      console.error('playAudio error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  const togglePlay = useCallback(async () => {
    const state = await TrackPlayer.getState();
    if (state === State.Playing) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  }, []);

  const seekTo = useCallback(async (position) => {
    await TrackPlayer.seekTo(position);
  }, []);

  const stopPlayer = useCallback(async () => {
    await TrackPlayer.reset();
    dispatch(clearCurrentAudio());
  }, [dispatch]);

  const skipForward = useCallback(async () => {
    const pos = await TrackPlayer.getPosition();
    await TrackPlayer.seekTo(Math.min(pos + 10, progress.duration));
  }, [progress.duration]);

  const skipBackward = useCallback(async () => {
    const pos = await TrackPlayer.getPosition();
    await TrackPlayer.seekTo(Math.max(pos - 10, 0));
  }, []);

  return {
    currentAudio,
    isPlaying: playbackState.state === State.Playing,
    isLoading: isLoading || playbackState.state === State.Buffering,
    progress,
    playAudio,
    togglePlay,
    seekTo,
    stopPlayer,
    skipForward,
    skipBackward,
  };
};

export default useAudioPlayer;

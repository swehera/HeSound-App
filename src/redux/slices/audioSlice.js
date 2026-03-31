import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import audioService from '@services/audioService';

export const fetchFeed = createAsyncThunk('audio/fetchFeed', async (params, {rejectWithValue}) => {
  try {
    const res = await audioService.getFeed(params);
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed to load feed');
  }
});

export const fetchTrending = createAsyncThunk('audio/fetchTrending', async (_, {rejectWithValue}) => {
  try {
    const res = await audioService.getTrending(20);
    return res.data.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed');
  }
});

export const fetchMyAudios = createAsyncThunk('audio/fetchMyAudios', async (params, {rejectWithValue}) => {
  try {
    const res = await audioService.getMyAudios(params);
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed');
  }
});

export const deleteAudio = createAsyncThunk('audio/delete', async (id, {rejectWithValue}) => {
  try {
    await audioService.deleteAudio(id);
    return id;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Delete failed');
  }
});

const audioSlice = createSlice({
  name: 'audio',
  initialState: {
    feed: [],
    feedPagination: null,
    trending: [],
    myAudios: [],
    myAudiosPagination: null,
    currentAudio: null,
    playerVisible: false,
    isPlaying: false,
    loading: false,
    feedLoading: false,
    error: null,
  },
  reducers: {
    setCurrentAudio: (state, action) => {
      state.currentAudio = action.payload;
      state.playerVisible = true;
    },
    setPlayerVisible: (state, action) => {
      state.playerVisible = action.payload;
    },
    setIsPlaying: (state, action) => {
      state.isPlaying = action.payload;
    },
    clearCurrentAudio: (state) => {
      state.currentAudio = null;
      state.playerVisible = false;
      state.isPlaying = false;
    },
    clearError: (state) => { state.error = null; },
    updateAudioInList: (state, action) => {
      const idx = state.myAudios.findIndex(a => a.id === action.payload.id);
      if (idx >= 0) state.myAudios[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchFeed.pending, (s) => { s.feedLoading = true; });
    builder.addCase(fetchFeed.fulfilled, (s, a) => {
      s.feedLoading = false;
      s.feed = a.payload.data;
      s.feedPagination = a.payload.pagination;
    });
    builder.addCase(fetchFeed.rejected, (s, a) => { s.feedLoading = false; s.error = a.payload; });

    builder.addCase(fetchTrending.fulfilled, (s, a) => { s.trending = a.payload; });

    builder.addCase(fetchMyAudios.pending, (s) => { s.loading = true; });
    builder.addCase(fetchMyAudios.fulfilled, (s, a) => {
      s.loading = false;
      s.myAudios = a.payload.data;
      s.myAudiosPagination = a.payload.pagination;
    });
    builder.addCase(fetchMyAudios.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    builder.addCase(deleteAudio.fulfilled, (s, a) => {
      s.myAudios = s.myAudios.filter(a2 => a2.id !== a.payload);
    });
  },
});

export const {setCurrentAudio, setPlayerVisible, setIsPlaying, clearCurrentAudio, clearError, updateAudioInList} = audioSlice.actions;
export default audioSlice.reducer;

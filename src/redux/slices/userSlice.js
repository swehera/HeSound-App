import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import userService from '@services/userService';

export const fetchCreatorProfile = createAsyncThunk('user/fetchCreatorProfile', async (id, {rejectWithValue}) => {
  try {
    const res = await userService.getCreatorProfile(id);
    return res.data.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed');
  }
});

export const toggleFollow = createAsyncThunk('user/toggleFollow', async ({creatorId, isFollowing}, {rejectWithValue}) => {
  try {
    let res;
    if (isFollowing) {
      res = await userService.unfollow(creatorId);
    } else {
      res = await userService.follow(creatorId);
    }
    return {creatorId, ...res.data.data};
  } catch (e) {
    return rejectWithValue(e.response?.data?.message || 'Failed');
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState: {
    viewedCreator: null,
    followStatus: {},
    loading: false,
    error: null,
  },
  reducers: {
    setFollowStatus: (state, action) => {
      state.followStatus[action.payload.creatorId] = action.payload.following;
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCreatorProfile.pending, (s) => { s.loading = true; });
    builder.addCase(fetchCreatorProfile.fulfilled, (s, a) => {
      s.loading = false;
      s.viewedCreator = a.payload;
    });
    builder.addCase(fetchCreatorProfile.rejected, (s, a) => { s.loading = false; s.error = a.payload; });

    builder.addCase(toggleFollow.fulfilled, (s, a) => {
      s.followStatus[a.payload.creatorId] = a.payload.following;
    });
  },
});

export const {setFollowStatus, clearError} = userSlice.actions;
export default userSlice.reducer;

export const ROLES = {
  ADMIN: 'admin',
  CREATOR: 'creator',
  USER: 'user',
};

export const SORT_OPTIONS = [
  {label: 'Newest', value: 'newest'},
  {label: 'Most Played', value: 'most_played'},
];

export const GENRES = [
  'Electronic', 'Jazz', 'Hip-Hop', 'Pop', 'Rock', 'Classical',
  'R&B', 'Country', 'Reggae', 'Blues', 'Folk', 'Ambient',
  'Lo-Fi', 'Podcast', 'Audiobook', 'Comedy', 'Other',
];

export const SEARCH_TYPES = [
  {label: 'All', value: 'all'},
  {label: 'Audio', value: 'audio'},
  {label: 'Creators', value: 'creator'},
];

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@hesound_access_token',
  REFRESH_TOKEN: '@hesound_refresh_token',
  USER: '@hesound_user',
  PERSIST_ROOT: '@hesound_persist_root',
};

export const AUDIO_FORMATS = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a'];
export const IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];

export const PAGINATION_LIMIT = 10;

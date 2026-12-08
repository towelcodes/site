/**
 * Types for the passport API response, derived from `sample.json`.
 *
 * Notes:
 * - Array values are truncated in the sample, so element shapes are inferred
 *   from the entries present.
 * - Fields that are `null` in every sample entry (e.g. `moodArc`,
 *   `longestDrought`) are typed with an inferred shape plus `| null`.
 * - `metadata` is a union keyed by `media_items.source`; narrow on `source`
 *   before accessing source-specific fields.
 */

export interface Profile {
  display_name: string;
  username: string;
  avatar_url: string;
  profile_color: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Platform {
  id: number;
  name: string;
}

// ---------------------------------------------------------------------------
// Media metadata (shape depends on `source`)
// ---------------------------------------------------------------------------

export interface IgdbCover {
  id: number;
  image_id: string;
}

export interface IgdbMetadata {
  id: number;
  name: string;
  cover: IgdbCover;
  genres?: Genre[];
  coverImageUrl?: string;
  first_release_date: number;
}

export interface TmdbMetadata {
  id: number;
  name: string;
  title: string;
  genres: Genre[];
  genre_ids: number[];
  media_type: string;
  poster_path: string;
  vote_average: number;
  original_name?: string;
  first_air_date?: string;
  release_date?: string;
  runtime?: number;
  __source?: string;
}

export interface AniListTitle {
  native: string;
  romaji: string;
  english: string;
}

export interface AniListStartDate {
  day: number;
  month: number;
  year: number;
}

export interface AniListCoverImage {
  extraLarge: string;
  large: string;
  medium: string;
}

export interface AniListTag {
  name: string;
  rank: number;
}

export interface AniListMetadata {
  id: number;
  name: string;
  idMal: number;
  title: AniListTitle;
  format: string;
  genres: string[];
  studios: { nodes: { name: string }[] };
  chapters: number | null;
  episodes: number | null;
  startDate: AniListStartDate;
  coverImage: AniListCoverImage;
  averageScore: number;
  tags?: AniListTag[];
  isAdult?: boolean;
}

export interface MusicMetadata {
  isrc?: string;
  year?: string;
  album?: string;
  artist?: string;
  primary_type?: string;
  apple_music_id?: string;
  apple_music_url?: string;
  preview_source?: string;
  preview_store_url?: string;
  preview_url_resolver_v?: string | number;
}

/**
 * Discriminated in practice by `media_items.source`. Note: hardcover-sourced
 * books are not represented in the sample, so their metadata shape is unknown.
 */
export type MediaMetadata = IgdbMetadata | TmdbMetadata | AniListMetadata | MusicMetadata;

// ---------------------------------------------------------------------------
// Media items & entries
// ---------------------------------------------------------------------------

export interface MediaItem {
  id: string;
  name: string;
  /** Objects for igdb/tmdb, plain strings for anilist, null for music. */
  genres: Genre[] | string[] | null;
  mal_id: string | null;
  source: string;
  igdb_id: number | null;
  imdb_id: string | null;
  /** Only present on favorites / next_up / now_ghost items. */
  is_adult?: boolean;
  /** Only present on favorites / next_up / now_ghost items. */
  nsfw_cover?: boolean;
  metadata: MediaMetadata;
  platforms: Platform[] | null;
  media_type: string;
  external_id: string;
  release_year: number | null;
  cover_image_url: string;
  first_release_date: number | null;
}

export interface Entry {
  id: string;
  note: string | null;
  hidden: boolean;
  rating: number | null;
  status: string;
  favorite: boolean;
  platform: string | null;
  created_at: string;
  note_color: string | null;
  started_at: string | null;
  updated_at: string;
  media_items: MediaItem;
  completed_at: string | null;
  custom_cover_url: string | null;
}

export interface MediaCollection {
  entries: Entry[];
  total: number;
}

export interface FavoriteSlot {
  position: number;
  media_item_id: string;
  entry_id: string;
  media_items: MediaItem;
  rating: number | null;
  platform: string | null;
  custom_cover_url: string | null;
}

export interface Favorites {
  slots: FavoriteSlot[];
}

export interface NextUp {
  entries: Entry[];
}

// ---------------------------------------------------------------------------
// Insights
// ---------------------------------------------------------------------------

export interface BestMonth {
  count: number;
  month: string;
}

export interface YearCount {
  year: number;
  count: number;
}

export interface NameCount {
  name: string;
  count: number;
}

export interface ScoredGenre {
  name: string;
  count: number;
  score: number;
}

export interface PctNameCount {
  pct: number;
  name: string;
  count: number;
}

export interface CountrySplit {
  pct: number;
  code: string;
  name: string;
  count: number;
}

export interface RatingByGenre {
  avg: number;
  count: number;
  genre: string;
}

export interface PlayedGame {
  name: string;
  minutes: number;
}

export interface MediaTypeSplit {
  anime: number;
  films: number;
  manga: number;
  series: number;
}

export interface MusicTypeSplit {
  albums: number;
  tracks: number;
  artists: number;
}

export interface ArtistTypeSplit {
  groups: number;
  others: number;
  persons: number;
  orchestras: number;
}

export interface ReleaseFormSplit {
  eps: number;
  albums: number;
  singles: number;
  compilations: number;
}

export interface AudiophileStats {
  adm: number;
  atmos: number;
  hiRes: number;
  lyrics: number;
  admShare: number;
  coverage: number;
  lossless: number;
  atmosShare: number;
  hiResShare: number;
  trackCount: number;
  lyricsShare: number;
  losslessShare: number;
  resolvedCount: number;
}

export interface EpisodeTop {
  name: string;
  season: number;
  episode: number;
  episodes: number;
  finished: boolean;
}

export interface EpisodesStats {
  top: EpisodeTop;
  shows: number;
  episodes: number;
}

/** Fields shared by every `insights.bySource` entry. */
export interface SourceInsights {
  total: number;
  stdDev: number;
  dropped: number;
  planned: number;
  avgRating: number;
  bestMonth: BestMonth;
  completed: number;
  topGenres: ScoredGenre[];
  inProgress: number;
  completionRate: number;
  generosityLabel: string;
  ratingDistribution: number[];
  /** Always null in the sample; assumed to be a series of values when present. */
  moodArc?: number[] | null;
}

export interface IgdbInsights extends SourceInsights {
  lovedLong: number | null;
  topPlayed: PlayedGame[];
  topStudio: {
    name: string;
    count: number;
    franchiseOverlap: number;
  };
  topThemes: NameCount[];
  hatePlayed: number | null;
  steamHours: {
    played: number;
    top3Share: number;
    underHour: number;
  };
  studioSplit: NameCount[];
  themedGames: number;
  favoriteYear: YearCount;
  topFranchise: string | null;
  topPlatforms: NameCount[];
  neverLaunched: number;
  platformLabel: string;
  platformSplit: PctNameCount[];
  ratingByGenre: RatingByGenre[];
  franchiseSplit: NameCount[];
  longestDrought: number | null;
  mostPlayedGame: PlayedGame;
  adventurousPick: {
    name: string;
    genre: string;
  };
  statusSetByHand: {
    total: number;
    completed: number;
  };
  biggestRatingGap: number | null;
  yearDistribution: YearCount[];
  genreDiversityLabel: string;
  totalPlaytimeMinutes: number;
}

export interface TmdbInsights extends SourceInsights {
  countrySplit: CountrySplit[];
  favoriteYear: YearCount;
  ratingByGenre: RatingByGenre[];
  animationShare: number;
  longestDrought: number | null;
  mediaTypeSplit: MediaTypeSplit;
  overhypedPicks: unknown[];
  contrarianCount: number;
  guiltyPleasures: unknown[];
  nonEnglishShare: number;
  biggestRatingGap: number | null;
  yearDistribution: YearCount[];
  genreDiversityLabel: string;
  totalRuntimeMinutes: number;
}

export interface AnilistInsights extends SourceInsights {
  favoriteYear: YearCount;
  mediaTypeSplit: MediaTypeSplit;
}

export interface MusicInsights extends SourceInsights {
  decadeLeap: string | null;
  topArtists: PctNameCount[];
  favoriteYear: YearCount;
  longestDrought: number | null;
  musicTypeSplit: MusicTypeSplit;
  artistTypeSplit: ArtistTypeSplit;
  releaseFormSplit: ReleaseFormSplit;
  yearDistribution: YearCount[];
  genreDiversityLabel: string;
}

export interface BooksCombinedInsights extends SourceInsights {
  dnfRate: number;
  topAuthors: PctNameCount[];
  totalPages: number;
  favoriteYear: YearCount;
  fictionShare: number;
  languageSplit: PctNameCount[];
  ratingByGenre: RatingByGenre[];
  longestDrought: number | null;
  overhypedPicks: unknown[];
  avgPagesPerBook: number;
  contrarianCount: number;
  guiltyPleasures: unknown[];
  biggestRatingGap: number | null;
  yearDistribution: YearCount[];
  genreDiversityLabel: string;
}

export interface MusicCombinedInsights extends MusicInsights {
  audiophile: AudiophileStats;
  composerOverlapCount: number;
}

export interface MoviesCombinedInsights extends TmdbInsights {
  episodes: EpisodesStats;
}

export interface InsightsBySource {
  igdb: IgdbInsights;
  tmdb: TmdbInsights;
  anilist: AnilistInsights;
  hardcover: SourceInsights;
  apple_music: MusicInsights;
  musicbrainz: MusicInsights;
  books_combined: BooksCombinedInsights;
  music_combined: MusicCombinedInsights;
  movies_combined: MoviesCombinedInsights;
}

export interface Insights {
  total: number;
  stdDev: number;
  dropped: number;
  planned: number;
  bySource: InsightsBySource;
  avgRating: number;
  bestMonth: BestMonth;
  completed: number;
  topGenres: ScoredGenre[];
  inProgress: number;
  cacheVersion: number;
  completionRate: number;
  generosityLabel: string;
  ratingDistribution: number[];
}

// ---------------------------------------------------------------------------
// Root response
// ---------------------------------------------------------------------------

export interface Xp {
  xp: number;
  level: number;
  progress: number;
}

export interface NowGhost {
  /** Assumed nullable when `live` is false. */
  entry: Entry | null;
  live: boolean;
}

export interface PassportResponse {
  access: string;
  profile: Profile;
  games: MediaCollection;
  movies: MediaCollection;
  books: MediaCollection;
  music: MediaCollection;
  favorites: Favorites;
  insights: Insights;
  xp: Xp;
  next_up: NextUp;
  /** Empty in the sample; assumed to use the same entry shape. */
  manual_entries: Entry[];
  now_ghost: NowGhost;
  /** Map of cover URL -> thumbhash. */
  thumbhashes: Record<string, string>;
}

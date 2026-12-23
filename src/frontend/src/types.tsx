export interface YoutubeVideo {
  id: number;
  title: string;
  titleUrl: string | null;
  time: string;
  details: string[];
  channel: string | null;
}

export interface YoutubeComment {
  id: number;
  videoId: string;
  channelId: string;
  commentId: string;
  text: string;
  time: string;
}

export interface KeepListContent {
  textHtml: string;
  text: string;
  isChecked: boolean;
}

export interface KeepAnnotation {
  description: string;
  source: string;
  title: string;
  url: string;
}

export interface KeepEntry {
  id: number;
  title: string;
  userEditedTimestampUsec: string;
  createdTimestampUsec: string;
  listContent: KeepListContent[];
  textContent: string;
  textContentHtml: string;
  color: string;
  annotations: KeepAnnotation[];
  isTrashed: boolean;
  isPinned: boolean;
  isArchived: boolean;
}

export interface TabData {
  "youtube-watch": YoutubeVideo;
  "youtube-search": YoutubeVideo;
  comments: YoutubeComment;
  notes: KeepEntry;
  other: YoutubeVideo;
}
export type Tab = keyof TabData;

export type NoteBox = "notes" | "archived" | "trash";

export interface PaginationInfo {
  page: number;
  per_page: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}
export type Results = { [T in Tab]?: ApiResponse<TabData[T]> };

export interface Summary {
  sources: Record<
    string,
    {
      total: number;
      /** Counts by month, such as "2024-10". Notes have boxes instead. */
      months?: Record<string, number>;
      boxes?: Record<NoteBox, number>;
    }
  >;
  has_data: boolean;
  has_other_activity: boolean;
}

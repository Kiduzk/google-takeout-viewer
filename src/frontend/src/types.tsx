export interface YoutubeVideo {
  id: number;
  title: string;
  titleUrl: string | null;
  time: string;
  details: string[];
  channel: string | null;
  /** Only searches have this. */
  engine?: "YouTube" | "Google";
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
  checked: boolean;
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
  /** A JSON list of KeepListContent. */
  listContent: string | null;
  textContent: string;
  textContentHtml: string;
  color: string;
  annotations: KeepAnnotation[];
  isTrashed: boolean;
  isPinned: boolean;
  isArchived: boolean;
}

/** Every item says which source it came from, so different kinds can share a list. */
export type Item =
  | ({ source: "youtube_history" | "youtube_search" | "other_activity" } & YoutubeVideo)
  | ({ source: "youtube_comments" } & YoutubeComment)
  | ({ source: "google_keep" } & KeepEntry);
export type Source = Item["source"];
export type Tab = "everything" | Source;

export type NoteBox = "notes" | "archived" | "trash";

export interface PaginationInfo {
  page: number;
  per_page: number;
  total: number;
  pages: number;
}

export interface ListResult {
  data: Item[];
  pagination: PaginationInfo;
}

export interface Summary {
  sources: Record<
    Tab,
    {
      total: number;
      /** Counts by month, such as "2024-10". */
      months: Record<string, number>;
      /** Only notes have these. */
      boxes?: Record<NoteBox, number>;
    }
  >;
  has_data: boolean;
  has_other_activity: boolean;
}

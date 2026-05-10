export type TabId = 'rhythms' | 'chaos' | 'trends' | 'correlations' | 'triggers' | 'genres';

export interface Event {
  id: number; category: string; subcategory?: string; title: string;
  started_at: string; ended_at?: string; duration_min: number;
  enjoyment: number; mood_score: number; location?: string;
  planned: boolean; tags?: string[];
}
export interface SearchResult { events: Event[]; total: number; query: string; }
export interface Suggestion { text: string; type: string; count: number; }
export interface WSPayload { chaos_score: number; today_count: number; latest_event: Event|null; timestamp: string; }
export interface WSMessage { type: string; payload: WSPayload; }

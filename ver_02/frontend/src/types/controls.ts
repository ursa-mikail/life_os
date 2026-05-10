// Shared control state shapes — one per tab
export interface RhythmsControls {
  metric: string;
  aggregation: string;
  periods: number;
  sensitivity: number;
  timeFilter: string;
  weekMetric: 'weekday' | 'weekend';
  metricFilter: string;
}
export interface ChaosControls {
  threshold: number;
  normalize: boolean;
  rangeFilter: string;
}
export interface TrendsControls {
  metric: string;
  window: number;
  smoothing: string;
  forecast: boolean;
  metricFilter: string;
}
export interface CorrelationsControls {
  metricX: string;
  metricY: string;
  lag: number;
  dirFilter: string;
}
export interface TriggersControls {
  target: string;
  minConf: number;
  minOcc: number;
  confFilter: string;
}
export interface GenresControls {
  k: number;
  similarity: number;
  features: string[];
  selected: number;
}

export interface AllControls {
  rhythms:      RhythmsControls;
  chaos:        ChaosControls;
  trends:       TrendsControls;
  correlations: CorrelationsControls;
  triggers:     TriggersControls;
  genres:       GenresControls;
}

export const DEFAULT_CONTROLS: AllControls = {
  rhythms:      { metric:'enjoyment', aggregation:'avg', periods:30, sensitivity:0.5, timeFilter:'All Day', weekMetric:'weekday', metricFilter:'All' },
  chaos:        { threshold:60, normalize:true, rangeFilter:'90 days' },
  trends:       { metric:'enjoyment', window:7, smoothing:'moving_avg', forecast:false, metricFilter:'Enjoyment' },
  correlations: { metricX:'sleep_hours', metricY:'mood_score', lag:0, dirFilter:'All' },
  triggers:     { target:'', minConf:60, minOcc:5, confFilter:'All' },
  genres:       { k:5, similarity:0.7, features:['enjoyment','mood_score','energy_after','duration_min'], selected:0 },
};

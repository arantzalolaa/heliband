export type LocationWeatherStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'permissionDenied'
  | 'offline'
  | 'error';

export interface CurrentWeather {
  readonly conditionCode: number;
  readonly conditionText: string;
  readonly isDay: boolean;
  readonly temperatureC: number;
  readonly feelsLikeC: number;
  readonly cloudPercent: number;
  readonly precipitationMm: number;
  readonly observedAt: Date;
}

export interface LocationWeatherSnapshot {
  readonly status: LocationWeatherStatus;
  readonly weather: CurrentWeather | null;
}

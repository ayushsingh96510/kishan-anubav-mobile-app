interface ILocationData {
    latitude: number;
    longitude: number;
    city: string;
    region: string;
    country: string;
    subregion: string;
    district: string;
    street: string;
}
interface IWeatherData {
    temperature: number;
    humidity: number;
    rain: number;
    windSpeed?: number;
    forecast?: IDailyForecast[];
}
interface IDailyForecast {
    date: string;           // ISO date string e.g. "2026-11-28"
    temperatureMax: number;
    temperatureMin: number;
    weatherCode: number;    // WMO weather code
    humidity: number;
    rain: number;
    windSpeed: number;
}
export { ILocationData, IWeatherData, IDailyForecast };

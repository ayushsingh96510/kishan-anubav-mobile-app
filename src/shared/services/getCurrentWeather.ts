import axios from "axios";
import { IDailyForecast, IWeatherData } from "../types/types";
export async function getCurrentWeather(lat: number, long: number): Promise<IWeatherData> {
    const response = await axios.get(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,relative_humidity_2m,rain,windspeed_10m&daily=temperature_2m_max,temperature_2m_min,weathercode,relative_humidity_2m_mean,rain_sum,windspeed_10m_max&timezone=Asia/Kolkata&forecast_days=7`
        );
    const daily = response.data.daily;
    const forecast: IDailyForecast[] = (daily?.time ?? []).map((date: string, i: number) => ({
        date,
        temperatureMax: daily.temperature_2m_max[i],
        temperatureMin: daily.temperature_2m_min[i],
        weatherCode: daily.weathercode[i],
        humidity: daily.relative_humidity_2m_mean?.[i] ?? 0,
        rain: daily.rain_sum?.[i] ?? 0,
        windSpeed: daily.windspeed_10m_max?.[i] ?? 0,
    }));
    const weatherData: IWeatherData = {
        temperature: response.data.current.temperature_2m,
        humidity: response.data.current.relative_humidity_2m,
        rain: response.data.current.rain,
        windSpeed: response.data.current.windspeed_10m ?? 23,
        forecast,
    }
    console.log("Weather Data:", weatherData);
    return weatherData;
}

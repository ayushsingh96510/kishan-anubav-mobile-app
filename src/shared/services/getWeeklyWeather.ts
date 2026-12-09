import axios from 'axios';
import { IWeatherData } from '../types/types';
/**
 * Fetch 7‑day weather forecast for given coordinates using Open‑Meteo API.
 * Returns an object that contains the daily arrays for max/min temperature and weather code.
 */
export async function getWeeklyWeather(lat: number, long: number): Promise<IWeatherData> {
  const response = await axios.get(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}` +
      `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
      `&timezone=Asia/Kolkata&past_days=0&forecast_days=7`
  );
  // Shape matches IWeatherData; you may extend the interface as needed.
  const weatherData = {
    daily: response.data.daily,
  } as unknown as IWeatherData;
  return weatherData;
}

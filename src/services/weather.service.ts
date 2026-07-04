export class WeatherService {
  static async fetchWeatherData(location: string): Promise<any> {
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
      throw new Error('WEATHER_API_KEY is missing. Add it to your .env file and restart the server.');
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?appid=${apiKey}&q=${encodeURIComponent(location)}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Error fetching weather data: ${response.status} ${response.statusText} - ${text}`);
    }

    return response.json();
  }
}

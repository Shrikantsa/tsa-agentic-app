import type { Request, Response } from 'express';
import { WeatherService } from '../services/weather.service.ts';

export class WeatherController {
  static async getWeatherData(req: Request, res: Response) {
    try {
      const q = req.query.q;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ success: false, message: "Query parameter 'q' is required." });
      }

      const data = await WeatherService.fetchWeatherData(q);
      return res.json({ success: true, data });
    } catch (error: any) {
      console.error('Weather API error:', error);
      return res.status(500).json({ success: false, message: error?.message || 'Unable to fetch weather data' });
    }
  }
}

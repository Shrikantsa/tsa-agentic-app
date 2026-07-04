import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { WeatherService } from '../../../services/weather.service.ts';

export function registerWeatherTools(mcpServer: McpServer) {
  console.log('Registering Weather Tools...');

  mcpServer.registerTool(
    'getWeatherData',
    {
      title: 'Get live weather by city or region',
      description: 'Retrieve the live weather data of a city from an external API',
      inputSchema: {
        city: z.string(),
        country: z.string().optional(),
      },
      outputSchema: {
        data: z.any(),
      },
    },
    async ({ city, country }) => {
      const query = country ? `${city}, ${country}` : city;
      const data = await WeatherService.fetchWeatherData(query);

      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: { data },
      };
    }
  );
}

// 出典: Articles/下巻/第４章/4-4.md:158

import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";

interface WeatherData {
  weather: string;
  temperature: number;
}

export async function fetchWeather(
  city: string,
): Promise<{ content: [{ type: "text"; text: string }] }> {
  if (!city) {
    throw new McpError(ErrorCode.InvalidParams, "city は必須です");
  }

  try {
    const response = await fetch(
      `https://api.weather.example.com/current?city=${encodeURIComponent(city)}`,
    );
    if (!response.ok) throw new Error(`APIエラー: ${response.status}`);
    const data = (await response.json()) as WeatherData;
    return {
      content: [
        {
          type: "text",
          text: `${city}の天気: ${data.weather}\n気温: ${data.temperature}°C`,
        },
      ],
    };
  } catch (error) {
    if (error instanceof McpError) throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new McpError(
      ErrorCode.InternalError,
      `天気情報の取得に失敗しました: ${message}`,
    );
  }
}

import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export const chatService = {
  async sendMessageToLLM(message: string): Promise<string> {
    try {
      const response = await axios.post<{ reply: string }>(
        `${API_URL}/chat`,
        { message }
      );
      return response.data.reply;
    } catch (error) {
      console.error('Error communicating with LLM:', error);
      throw error;
    }
  }
};

import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class AppService {
  async getHello() {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Explain how AI works in a few words',
    });
    console.log(response.text);
    return `'Hello World!' AI response: ${response.text ?? ''}`;
  }
}

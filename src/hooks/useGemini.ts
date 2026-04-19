import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = 'gemini-3-flash-preview'; // High speed, good performance for this task

interface GenerationInput {
  name: string;
  content: string;
}

interface GenerationResult {
  status: string;
  observation: string;
}

export function useGemini() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateRecords = async (inputs: GenerationInput[]): Promise<GenerationResult[] | null> => {
    if (!API_KEY) {
      setError('APIキーが設定されていません。.envファイルを確認してください。');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });

      const promises = inputs.map(async (input) => {
        const prompt = `
以下の情報をもとに、福祉施設の支援記録を日本語で作成してください。

【利用者名】
${input.name}

【入力内容】
${input.content || '特になし'}

【指示内容】
・入力内容（作業内容や本人の様子など）から、丁寧な支援記録を作成してください。
・「状態（客観的な事実や様子）」と「考察（支援員としての気づきや今後の対応策）」を推測・補完して構成してください。
・指示がない場合でも、入力内容に即した適切な考察を加えてください。
・簡潔かつ丁寧に記載してください。
・Markdownの太字（**）は使用しないでください。

【出力形式】
状態：(文章)
考察：(文章)
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().replace(/\*\*/g, '');

        // Simple parsing
        const statusMatch = text.match(/状態：([\s\S]*?)(?=考察：|$)/);
        const observationMatch = text.match(/考察：([\s\S]*?)$/);

        return {
          status: statusMatch ? statusMatch[1].trim() : '生成失敗',
          observation: observationMatch ? observationMatch[1].trim() : '生成失敗'
        };
      });

      const resolvedResults = await Promise.all(promises);
      return resolvedResults;
    } catch (err: any) {
      console.error('AI Generation Error:', err);
      setError('AI生成中にエラーが発生しました。');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { generateRecords, loading, error };
}

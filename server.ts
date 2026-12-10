import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 500,
      message: 'AI key is not configured. Please check your key in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key permission error. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached for AI generation. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'AI generation failed. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // AI Language Studio Generator (Any-to-Any Language Translation, Phrases, Conversation & Grammar)
  app.post('/api/ai/language-generate', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        fromLangName?: string;
        fromLangCode?: string;
        toLangName?: string;
        toLangCode?: string;
        prompt?: string;
        mode?: string;
      };

      const promptText = String(body.prompt || '').trim();
      if (!promptText || promptText.length > 600) {
        res.status(400).json({ error: 'ദയവായി ഒരു വാചകമോ വിഷയമോ നൽകുക (1-600 അക്ഷരങ്ങൾ).' });
        return;
      }

      const fromLang = String(body.fromLangName || 'Malayalam').trim();
      const toLang = String(body.toLangName || 'English').trim();
      const mode = String(body.mode || 'phrases').trim();

      const modeInstruction =
        mode === 'translate'
          ? `Translate accurately from ${fromLang} to ${toLang} and include 2 helpful natural variations.`
          : mode === 'conversation'
            ? `Generate a practical 4-line real-life dialogue / conversation in ${toLang} with ${fromLang} meanings about the user's situation.`
            : mode === 'grammar'
              ? `Explain the grammar pattern and provide 4 clear example sentences moving from ${fromLang} to ${toLang}.`
              : `Generate 5 practical everyday phrases from ${fromLang} to ${toLang} matching the topic.`;

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${modeInstruction}\nUser input/topic: "${promptText}"\nInclude clear romanized phonetic pronunciation for ${toLang} readable by learners, and a concise learning tip in ${fromLang} (or English if clearer).`,
        config: {
          systemInstruction:
            'You are a warm, precise multilingual language tutor. Return only valid JSON matching the schema.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'A brief 1-2 sentence overview of the generated lesson or grammar tip.',
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sourceText: {
                      type: Type.STRING,
                      description: `Sentence in ${fromLang}`,
                    },
                    targetText: {
                      type: Type.STRING,
                      description: `Equivalent sentence in ${toLang}`,
                    },
                    pronunciation: {
                      type: Type.STRING,
                      description: `Easy phonetic pronunciation guide for ${toLang}`,
                    },
                    usageTip: {
                      type: Type.STRING,
                      description: 'Short context or grammar tip for speaking naturally',
                    },
                  },
                  required: ['sourceText', 'targetText', 'pronunciation', 'usageTip'],
                },
              },
            },
            required: ['summary', 'items'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty response from AI model.' });
        return;
      }
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      console.error('AI language-generate error:', err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // AI Study Lesson & Quiz Generator (Supports ANY Language)
  app.post('/api/ai/study-generate', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        subjectName?: string;
        englishName?: string;
        topicPrompt?: string;
        outputLang?: string;
        targetLanguageName?: string;
      };

      const topicPrompt = String(body.topicPrompt || '').trim();
      if (!topicPrompt || topicPrompt.length > 600) {
        res.status(400).json({ error: 'ദയവായി പഠിക്കേണ്ട ടോപ്പിക്ക് നൽകുക (1-600 അക്ഷരങ്ങൾ).' });
        return;
      }

      const subjectName = String(body.subjectName || 'Science').trim();
      const englishName = String(body.englishName || subjectName).trim();
      const outputLang = String(body.outputLang || 'bilingual').trim();
      const targetLanguageName = String(body.targetLanguageName || '').trim();

      const langDirective = targetLanguageName
        ? `Write the lesson title, summary, details, and quiz clearly in ${targetLanguageName} (include key English or Malayalam academic/legal terms in parentheses if helpful for learners). Also suggest 2 YouTube search queries in ${targetLanguageName} and 2 in English.`
        : outputLang === 'en'
          ? 'Write the lesson title, summary, details, and quiz clearly in English.'
          : outputLang === 'ml'
            ? 'Write the lesson title, summary, details, and quiz clearly in Malayalam (മലയാളം).'
            : 'Write the lesson title, summary, details, and quiz in clear Malayalam paired with key English scientific/academic terms in parentheses (Bilingual ML + EN).';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Subject: ${subjectName} (${englishName})\nTopic requested: "${topicPrompt}"\n${langDirective}\nInclude clear bullet points, real-world examples, and suggest 2 YouTube search keywords in the target/local language (youtubeQueriesMl field) and 2 in English (youtubeQueriesEn field).`,
        config: {
          systemInstruction:
            'You are an expert science, law, math, language, and general knowledge educator. Always provide accurate, student-friendly explanations in the requested language and valid JSON.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              details: { type: Type.STRING },
              youtubeQueriesMl: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              youtubeQueriesEn: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              quizQuestion: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  answerIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'answerIndex', 'explanation'],
              },
            },
            required: ['title', 'summary', 'details', 'youtubeQueriesMl', 'youtubeQueriesEn', 'quizQuestion'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty response from AI model.' });
        return;
      }
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      console.error('AI study-generate error:', err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // AI Study Topic / Subject Translator (Translate ANY lesson into ANY language)
  app.post('/api/ai/study-translate', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        subjectName?: string;
        title?: string;
        summary?: string;
        details?: string;
        targetLanguage?: string;
      };

      const title = String(body.title || '').trim();
      const details = String(body.details || '').trim();
      const targetLanguage = String(body.targetLanguage || '').trim();

      if (!title || !targetLanguage) {
        res.status(400).json({ error: 'ദയവായി പാഠവും പഠിക്കേണ്ട ഭാഷയും തിരഞ്ഞെടുക്കുക.' });
        return;
      }

      const subjectName = String(body.subjectName || 'Study').trim();
      const summary = String(body.summary || '').trim();

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate and clearly adapt the following educational lesson for a learner studying in "${targetLanguage}". Preserve all scientific, legal, or mathematical accuracy and add helpful key-term explanations if needed.\n\nSubject: ${subjectName}\nTitle: ${title}\nSummary: ${summary}\nDetails:\n${details}`,
        config: {
          systemInstruction:
            'You are a multilingual educator. Translate and explain the lesson naturally in the requested target language. Return valid JSON only.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: `Lesson title in ${targetLanguage}` },
              summary: { type: Type.STRING, description: `Concise summary in ${targetLanguage}` },
              details: { type: Type.STRING, description: `Complete, clear explanation in ${targetLanguage}` },
              youtubeQuery: {
                type: Type.STRING,
                description: `Best YouTube search phrase in ${targetLanguage} to watch video lessons on this topic`,
              },
            },
            required: ['title', 'summary', 'details', 'youtubeQuery'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty response from AI model.' });
        return;
      }
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      console.error('AI study-translate error:', err);
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.get('/github-index.html', (_req: Request, res: Response) => {
      const outPath = path.join(distDir, 'github-index.html');
      if (!fs.existsSync(outPath)) {
        res.status(404).send('Standalone index.html not found');
        return;
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
      res.sendFile(outPath);
    });
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

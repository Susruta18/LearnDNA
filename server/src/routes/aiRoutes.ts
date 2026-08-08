import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { env } from '../config/env';
import { AIChat } from '../models/AIChat';

const router = Router();
router.use(protect);

// Helper: call Groq (primary) or OpenAI (fallback)
async function callAI(systemPrompt: string, userMessage: string, history: any[] = []): Promise<string> {
  try {
    if (env.GROQ_API_KEY) {
      const Groq = (await import('groq-sdk')).default;
      const groq = new Groq({ apiKey: env.GROQ_API_KEY });
      const messages: any[] = [
        { role: 'system', content: systemPrompt },
        ...history.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
        { role: 'user', content: userMessage },
      ];
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      });
      return completion.choices[0].message.content || '';
    } else if (env.OPENAI_API_KEY) {
      const OpenAI = (await import('openai')).default;
      const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
      const messages: any[] = [
        { role: 'system', content: systemPrompt },
        ...history.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMessage },
      ];
      const completion = await openai.chat.completions.create({ model: 'gpt-4o-mini', messages });
      return completion.choices[0].message.content || '';
    }
    return 'AI service not configured. Please add GROQ_API_KEY or OPENAI_API_KEY.';
  } catch (err: any) {
    console.error('[AI Error]', err.message);
    return `AI Error: ${err.message}`;
  }
}

// POST /api/ai/chat
router.post('/chat', async (req: any, res: Response) => {
  try {
    const { message, sessionId, mode = 'tutor', context = {} } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const systemPrompts: Record<string, string> = {
      tutor: `You are an expert AI tutor for LearnDNA. You teach clearly with examples, analogies, and encourage the student. Format responses using markdown. Be concise but comprehensive.`,
      career: `You are an expert career coach. Help the user plan their career, review skills, and give actionable advice.`,
      quiz: `You are a quiz generator. Create challenging but fair questions. Format as JSON when asked.`,
      summary: `You are an expert at summarizing content clearly and concisely. Extract key points and main ideas.`,
      general: `You are a helpful AI assistant for LearnDNA learning platform.`,
    };

    let session = sessionId ? await AIChat.findById(sessionId) : null;
    if (!session) {
      session = new AIChat({
        userId: req.user!._id,
        mode,
        context,
        messages: [],
      });
    }

    const history = session.messages.slice(-10); // last 10 for context window
    const response = await callAI(systemPrompts[mode] || systemPrompts.general, message, history);

    session.messages.push({ role: 'user', content: message, timestamp: new Date() });
    session.messages.push({ role: 'assistant', content: response, timestamp: new Date() });
    if (session.messages.length > 0 && !session.sessionTitle.includes(message.slice(0, 30))) {
      session.sessionTitle = message.slice(0, 50) + (message.length > 50 ? '...' : '');
    }
    await session.save();

    res.json({ response, sessionId: session._id, session });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/ai/quiz/generate
router.post('/quiz/generate', async (req: any, res: Response) => {
  try {
    const { topic, difficulty = 'medium', count = 5, context = '' } = req.body;
    const prompt = `Generate a JSON quiz with exactly ${count} questions about: "${topic}". Difficulty: ${difficulty}.
${context ? `Context: ${context}` : ''}
Return ONLY valid JSON in this exact format:
{
  "title": "Quiz title",
  "questions": [
    {
      "question": "Question text",
      "type": "mcq",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "A",
      "explanation": "Why this is correct",
      "difficulty": "${difficulty}",
      "points": 10
    }
  ]
}`;
    const response = await callAI('You are a quiz generation AI. Always return valid JSON only.', prompt);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const quiz = jsonMatch ? JSON.parse(jsonMatch[0]) : { title: topic, questions: [] };
      res.json({ quiz });
    } catch {
      res.json({ quiz: { title: topic, questions: [], raw: response } });
    }
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/ai/flashcards/generate
router.post('/flashcards/generate', async (req: any, res: Response) => {
  try {
    const { topic, count = 10, context = '' } = req.body;
    const prompt = `Generate ${count} flashcards about "${topic}". ${context ? `Context: ${context}` : ''}
Return ONLY valid JSON:
{
  "deckName": "Deck name",
  "cards": [{ "front": "Question/term", "back": "Answer/definition" }]
}`;
    const response = await callAI('You are a flashcard generation AI. Return only valid JSON.', prompt);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const deck = jsonMatch ? JSON.parse(jsonMatch[0]) : { deckName: topic, cards: [] };
      res.json({ deck });
    } catch {
      res.json({ deck: { deckName: topic, cards: [] } });
    }
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/ai/summarize
router.post('/summarize', async (req: any, res: Response) => {
  try {
    const { content, type = 'notes' } = req.body;
    const prompt = `Summarize the following ${type} content. Return a JSON with: 
{ "summary": "2-3 paragraph summary", "keyPoints": ["point 1", "point 2", ...], "mainTopics": ["topic1"] }
Content: ${content.slice(0, 8000)}`;
    const response = await callAI('You are an expert content summarizer. Return only valid JSON.', prompt);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: response, keyPoints: [] };
      res.json(result);
    } catch {
      res.json({ summary: response, keyPoints: [] });
    }
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/ai/roadmap/generate
router.post('/roadmap/generate', async (req: any, res: Response) => {
  try {
    const { careerGoal, currentLevel, interests, weeks = 8 } = req.body;
    const prompt = `Create a ${weeks}-week personalized learning roadmap for someone who wants to become: "${careerGoal}".
Current level: ${currentLevel}. Interests: ${interests?.join(', ')}.
Return ONLY valid JSON:
{
  "title": "Roadmap title",
  "weeks": [
    {
      "week": 1,
      "theme": "Week theme",
      "tasks": [
        { "type": "video|article|quiz|project|practice", "title": "Task title", "resource": "URL or description", "estimatedTime": 30, "xpReward": 50 }
      ]
    }
  ]
}`;
    const response = await callAI('You are a learning roadmap generation AI. Return only valid JSON.', prompt);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const roadmap = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
      res.json({ roadmap });
    } catch {
      res.json({ roadmap: null, raw: response });
    }
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/ai/mindmap/generate
router.post('/mindmap/generate', async (req: any, res: Response) => {
  try {
    const { topic, depth = 3 } = req.body;
    const prompt = `Create a mind map for the topic "${topic}" with ${depth} levels of depth.
Return ONLY valid JSON:
{
  "title": "${topic}",
  "nodes": [
    { "id": "1", "label": "Central topic", "parentId": null, "level": 0, "color": "#8B5CF6" },
    { "id": "2", "label": "Subtopic", "parentId": "1", "level": 1, "color": "#06B6D4" }
  ]
}`;
    const response = await callAI('You are a mind map generation AI. Return only valid JSON.', prompt);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const mindmap = jsonMatch ? JSON.parse(jsonMatch[0]) : { title: topic, nodes: [] };
      res.json({ mindmap });
    } catch {
      res.json({ mindmap: { title: topic, nodes: [] } });
    }
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET /api/ai/sessions - Get user's chat sessions
router.get('/sessions', async (req: any, res: Response) => {
  try {
    const sessions = await AIChat.find({ userId: req.user!._id })
      .sort({ updatedAt: -1 })
      .limit(20)
      .select('sessionTitle mode updatedAt messages');
    res.json({ sessions });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateEmail, summarizeMeeting, getAIRecommendations, analyzeSentiment } from '../services/aiService';

export const generateEmailAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, context } = req.body;
    const email = await generateEmail(type, context);
    res.json({ success: true, data: { email } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'AI email generation failed', error: (err as Error).message });
  }
};

export const summarizeMeetingAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { transcript } = req.body;
    if (!transcript) { res.status(400).json({ success: false, message: 'Transcript required' }); return; }
    const summary = await summarizeMeeting(transcript);
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Meeting summarization failed', error: (err as Error).message });
  }
};

export const getSentimentAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { text } = req.body;
    if (!text) { res.status(400).json({ success: false, message: 'Text required' }); return; }
    const sentiment = await analyzeSentiment(text);
    res.json({ success: true, data: { sentiment } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Sentiment analysis failed', error: (err as Error).message });
  }
};

export const getRecommendationsAI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { leadData } = req.body;
    const recommendations = await getAIRecommendations(leadData || {});
    res.json({ success: true, data: recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get AI recommendations', error: (err as Error).message });
  }
};

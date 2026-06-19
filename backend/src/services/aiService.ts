import OpenAI from 'openai';
import { ILead } from '../models/Lead';

let openaiClient: OpenAI | null = null;

const getClient = (): OpenAI => {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

export const calculateLeadScore = async (lead: Partial<ILead>): Promise<{ score: number; label: 'hot' | 'warm' | 'cold'; reasoning: string }> => {
  // Rule-based scoring (no AI token cost for basic scoring)
  let score = 0;
  if (lead.email) score += 10;
  if (lead.phone) score += 10;
  if (lead.company) score += 10;
  if (lead.dealValue) {
    if (lead.dealValue > 50000) score += 25;
    else if (lead.dealValue > 10000) score += 15;
    else score += 5;
  }
  if (lead.jobTitle?.toLowerCase().includes('ceo') || lead.jobTitle?.toLowerCase().includes('vp')) score += 20;
  if (lead.lastContactedAt) {
    const daysSince = (Date.now() - new Date(lead.lastContactedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 3) score += 20;
    else if (daysSince < 7) score += 10;
  }
  if (['website', 'referral'].includes(lead.source as string)) score += 10;

  score = Math.min(score, 100);
  const label = score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold';
  return { score, label, reasoning: `Score based on profile completeness, deal value, engagement, and source quality.` };
};

export const analyzeSentiment = async (text: string): Promise<'positive' | 'neutral' | 'negative'> => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key') {
    // Fallback keyword analysis
    const positive = ['great', 'excellent', 'happy', 'interested', 'love', 'perfect', 'yes', 'definitely'];
    const negative = ['bad', 'unhappy', 'cancel', 'not interested', 'no', 'problem', 'issue', 'complaint'];
    const lower = text.toLowerCase();
    const posCount = positive.filter(w => lower.includes(w)).length;
    const negCount = negative.filter(w => lower.includes(w)).length;
    if (posCount > negCount) return 'positive';
    if (negCount > posCount) return 'negative';
    return 'neutral';
  }

  const res = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'Analyze sentiment. Reply with only: positive, neutral, or negative.' },
      { role: 'user', content: text },
    ],
    max_tokens: 10,
  });
  const result = res.choices[0].message.content?.trim().toLowerCase() || 'neutral';
  return (['positive', 'negative'].includes(result) ? result : 'neutral') as 'positive' | 'neutral' | 'negative';
};

export const generateEmail = async (type: 'follow_up' | 'outreach' | 'support', context: Record<string, string>): Promise<string> => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key') {
    return `Subject: Follow-up from SmartCRM AI\n\nHi ${context.name || 'there'},\n\nThank you for your interest. I wanted to follow up on our recent conversation.\n\nBest regards,\n${context.sender || 'Your Sales Rep'}`;
  }

  const prompts = {
    follow_up: `Write a professional follow-up sales email to ${context.name} at ${context.company}. Context: ${context.notes || ''}`,
    outreach: `Write a compelling cold outreach email to ${context.name}, ${context.title} at ${context.company}.`,
    support: `Write a helpful customer support response to: ${context.issue}`,
  };

  const res = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a professional sales email writer. Keep emails concise, personal, and actionable.' },
      { role: 'user', content: prompts[type] },
    ],
    max_tokens: 400,
  });
  return res.choices[0].message.content || '';
};

export const summarizeMeeting = async (transcript: string): Promise<{ summary: string; actionItems: string[]; risks: string[]; nextSteps: string[] }> => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key') {
    return {
      summary: 'Meeting transcript analysis unavailable. Please configure OpenAI API key.',
      actionItems: ['Review meeting notes manually'],
      risks: [],
      nextSteps: ['Follow up with participants'],
    };
  }

  const res = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Summarize this meeting transcript. Return valid JSON with: summary, actionItems (array), risks (array), nextSteps (array).',
      },
      { role: 'user', content: transcript },
    ],
    max_tokens: 600,
    response_format: { type: 'json_object' },
  });

  const content = res.choices[0].message.content || '{}';
  return JSON.parse(content);
};

export const getAIRecommendations = async (leadData: Record<string, unknown>): Promise<{ bestTimeToContact: string; nextAction: string; upsellOpportunity?: string; churnRisk?: string }> => {
  const hour = new Date().getHours();
  return {
    bestTimeToContact: hour < 12 ? 'This afternoon (2-4 PM)' : 'Tomorrow morning (9-11 AM)',
    nextAction: 'Schedule a product demo call',
    upsellOpportunity: (leadData.dealValue as number) > 5000 ? 'Consider enterprise plan upsell' : undefined,
    churnRisk: undefined,
  };
};

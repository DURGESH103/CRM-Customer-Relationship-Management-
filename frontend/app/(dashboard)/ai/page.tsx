'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Sparkles, Mail, Mic, Heart, Lightbulb, Loader2, Copy, CheckCheck, Wand2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { aiApi } from '@/lib/queries';
import { sentimentColor } from '@/lib/utils';

export default function AIToolsPage() {
  const [emailType, setEmailType] = useState<'follow_up' | 'outreach' | 'support'>('follow_up');
  const [emailCtx, setEmailCtx] = useState({ name: '', company: '', notes: '' });
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [transcript, setTranscript] = useState('');
  const [meetingSummary, setMeetingSummary] = useState<{ summary: string; actionItems: string[]; risks: string[]; nextSteps: string[] } | null>(null);
  const [sentimentText, setSentimentText] = useState('');
  const [sentimentResult, setSentimentResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const emailMutation = useMutation({
    mutationFn: () => aiApi.generateEmail(emailType, emailCtx),
    onSuccess: (r) => setGeneratedEmail(r.data.data.email),
    onError: () => toast.error('Email generation failed'),
  });

  const meetingMutation = useMutation({
    mutationFn: () => aiApi.summarizeMeeting(transcript),
    onSuccess: (r) => setMeetingSummary(r.data.data),
    onError: () => toast.error('Summarization failed'),
  });

  const sentimentMutation = useMutation({
    mutationFn: () => aiApi.getSentiment(sentimentText),
    onSuccess: (r) => setSentimentResult(r.data.data.sentiment),
    onError: () => toast.error('Analysis failed'),
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout title="AI Tools">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">AI-Powered Tools</h2>
            <p className="text-xs text-muted-foreground">Supercharge your sales workflow with AI</p>
          </div>
        </div>

        <Tabs defaultValue="email">
          <TabsList className="grid grid-cols-3 w-full mb-6">
            <TabsTrigger value="email" className="gap-1.5"><Mail className="w-3.5 h-3.5" /> Email Generator</TabsTrigger>
            <TabsTrigger value="meeting" className="gap-1.5"><Mic className="w-3.5 h-3.5" /> Meeting Summary</TabsTrigger>
            <TabsTrigger value="sentiment" className="gap-1.5"><Heart className="w-3.5 h-3.5" /> Sentiment Analysis</TabsTrigger>
          </TabsList>

          {/* Email Generator */}
          <TabsContent value="email" className="space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2"><Wand2 className="w-4 h-4 text-primary" /> AI Email Generator</CardTitle>
                <CardDescription>Generate professional sales emails in seconds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Email Type</Label>
                    <Select value={emailType} onValueChange={v => setEmailType(v as typeof emailType)}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="follow_up">Follow-up</SelectItem>
                        <SelectItem value="outreach">Cold Outreach</SelectItem>
                        <SelectItem value="support">Support Response</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Contact Name</Label>
                    <Input placeholder="John Smith" value={emailCtx.name} onChange={e => setEmailCtx(p => ({ ...p, name: e.target.value }))} className="h-9" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Company</Label>
                    <Input placeholder="Acme Corp" value={emailCtx.company} onChange={e => setEmailCtx(p => ({ ...p, company: e.target.value }))} className="h-9" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Context / Notes</Label>
                  <Textarea placeholder="Add any context about the lead, previous interactions, or specific points to include..." value={emailCtx.notes} onChange={e => setEmailCtx(p => ({ ...p, notes: e.target.value }))} className="resize-none h-20" />
                </div>
                <Button onClick={() => emailMutation.mutate()} disabled={emailMutation.isPending} className="w-full">
                  {emailMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  Generate Email
                </Button>
                {generatedEmail && (
                  <div className="relative">
                    <Textarea value={generatedEmail} onChange={e => setGeneratedEmail(e.target.value)} className="resize-none h-48 font-mono text-xs pr-10" />
                    <button onClick={() => copyToClipboard(generatedEmail)} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-muted">
                      {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Meeting Summary */}
          <TabsContent value="meeting" className="space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2"><Mic className="w-4 h-4 text-primary" /> Meeting Summarizer</CardTitle>
                <CardDescription>Paste your meeting transcript to get AI-generated insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste your meeting transcript here..."
                  value={transcript}
                  onChange={e => setTranscript(e.target.value)}
                  className="resize-none h-40"
                />
                <Button onClick={() => meetingMutation.mutate()} disabled={meetingMutation.isPending || !transcript.trim()} className="w-full">
                  {meetingMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  Summarize Meeting
                </Button>
                {meetingSummary && (
                  <div className="space-y-3">
                    <div className="bg-muted/40 rounded-lg p-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Summary</p>
                      <p className="text-sm">{meetingSummary.summary}</p>
                    </div>
                    {meetingSummary.actionItems?.length > 0 && (
                      <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3">
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1.5 uppercase tracking-wide">Action Items</p>
                        <ul className="space-y-1">{meetingSummary.actionItems.map((item, i) => <li key={i} className="text-sm flex gap-2"><span className="text-blue-500 shrink-0">→</span>{item}</li>)}</ul>
                      </div>
                    )}
                    {meetingSummary.nextSteps?.length > 0 && (
                      <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-3">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5 uppercase tracking-wide">Next Steps</p>
                        <ul className="space-y-1">{meetingSummary.nextSteps.map((item, i) => <li key={i} className="text-sm flex gap-2"><span className="text-emerald-500 shrink-0">✓</span>{item}</li>)}</ul>
                      </div>
                    )}
                    {meetingSummary.risks?.length > 0 && (
                      <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3">
                        <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1.5 uppercase tracking-wide">Risks</p>
                        <ul className="space-y-1">{meetingSummary.risks.map((item, i) => <li key={i} className="text-sm flex gap-2"><span className="text-red-500 shrink-0">⚠</span>{item}</li>)}</ul>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sentiment Analysis */}
          <TabsContent value="sentiment" className="space-y-4">
            <Card className="glass-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2"><Heart className="w-4 h-4 text-primary" /> Sentiment Analysis</CardTitle>
                <CardDescription>Analyze customer sentiment from notes, emails, or conversations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste customer notes, email content, or conversation text here..."
                  value={sentimentText}
                  onChange={e => setSentimentText(e.target.value)}
                  className="resize-none h-32"
                />
                <Button onClick={() => sentimentMutation.mutate()} disabled={sentimentMutation.isPending || !sentimentText.trim()} className="w-full">
                  {sentimentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Heart className="w-4 h-4 mr-2" />}
                  Analyze Sentiment
                </Button>
                {sentimentResult && (
                  <div className="flex items-center justify-center gap-4 py-6 bg-muted/30 rounded-xl">
                    <div className="text-center">
                      <div className={`text-5xl mb-2`}>
                        {sentimentResult === 'positive' ? '😊' : sentimentResult === 'negative' ? '😞' : '😐'}
                      </div>
                      <Badge className={`text-sm px-4 py-1 capitalize ${sentimentResult === 'positive' ? 'bg-emerald-100 text-emerald-700' : sentimentResult === 'negative' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {sentimentResult}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-2">
                        {sentimentResult === 'positive' ? 'Customer shows positive engagement' :
                         sentimentResult === 'negative' ? 'Customer shows negative sentiment — follow up needed' :
                         'Customer sentiment is neutral'}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

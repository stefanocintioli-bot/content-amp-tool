import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { systemPrompt, userMessage } = await req.json();

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'API key not configured.' }, { status: 500 });
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || data.error?.message || 'Error generating content.';
  return NextResponse.json({ content: [{ text }] }, { status: response.status });
}

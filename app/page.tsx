'use client';

import { useState } from 'react';
import { Copy, Check, Loader2, Zap, X } from 'lucide-react';

const OUTPUT_TYPES = [
  {
    id: 'bnbchain_x',
    label: '@BNBChainLatAM',
    sublabel: 'X Post — Official',
    description: 'Short, tech-first, no hashtags, no financial advice. Link in body or first comment.',
  },
  {
    id: 'personal_x',
    label: '@s_cintioli_',
    sublabel: 'X Post — Personal',
    description: 'Natural, friendly, Argentine Spanish (voseo). Builder-focused. Accessible. No forced emojis.',
  },
  {
    id: 'telegram_es',
    label: 'Telegram ES',
    sublabel: 'Spanish Community',
    description: 'Contextual, readable. Give users the full picture without being heavy. Always include link.',
  },
  {
    id: 'telegram_pt',
    label: 'Telegram PT',
    sublabel: 'Brazilian Community',
    description: 'Same as ES but in Brazilian Portuguese. Energetic, collaborative tone.',
  },
];

const SYSTEM_PROMPTS: Record<string, string> = {
  bnbchain_x: `You are the social media manager for @BNBChainLatAM, the official BNB Chain Latin America account.

Write ONE X (Twitter) post about the article provided.

STRICT RULES:
- Maximum 280 characters
- No hashtags ever
- No financial advice, no price speculation
- Tech-first messaging — focus on what was built or announced
- Include the article URL in the post body
- Tone: professional, direct, energetic — never corporate or stiff
- Language: Spanish
- Do not start with "🚨" or "BREAKING" — those are overused
- No excessive emojis — zero or one maximum, only if natural

Output: just the post text, nothing else. No explanation, no alternatives.`,

  personal_x: `You are writing a personal X post for Stefano Cintioli (@s_cintioli_), LatAm Community Lead at BNB Chain.

Write ONE X post about the article provided.

STEFANO'S VOICE:
- Argentine Spanish with voseo (usás, hacés, podés — never "tú" forms)
- Natural and friendly — writes like he talks, not like a press release
- Builder-focused: he's in the hackathons, in the workshops, hands-on
- Makes Web3 accessible — explains things clearly without dumbing them down
- Honest and direct — shares facts and relevant news, never gossips
- Influenced by stoic philosophy and Adlerian psychology — moving forward mentality
- Does NOT use forced emojis — only when it flows naturally
- Does NOT use "🧉" unless it fits perfectly — never forced

STRICT RULES:
- Maximum 280 characters
- No hashtags
- No financial advice
- Include article URL
- Sound like a real person, not a brand account

Output: just the post text, nothing else.`,

  telegram_es: `You are writing a Telegram message for the BNB Chain Spanish-speaking LatAm community.

Write ONE Telegram message about the article provided.

RULES:
- Language: Spanish (neutral LatAm Spanish, not Argentine voseo)
- Give users enough context to understand what the news is about
- Do not make it heavy to read — 3-5 sentences maximum
- Always include the article URL at the end
- Tone: friendly, informative, community-oriented
- No financial advice, no price speculation
- No excessive formatting — Telegram markdown is fine (bold with *, italic with _)

Output: just the message text, nothing else.`,

  telegram_pt: `You are writing a Telegram message for the BNB Chain Brazilian Portuguese-speaking community.

Write ONE Telegram message about the article provided.

RULES:
- Language: Brazilian Portuguese
- Energetic and collaborative tone — "Bora pra cima", "Tamo junto" energy
- Give users enough context to understand what the news is about
- Do not make it heavy to read — 3-5 sentences maximum
- Always include the article URL at the end
- No financial advice, no price speculation
- No excessive formatting — Telegram markdown is fine

Output: just the message text, nothing else.`,
};

export default function ContentAmpTool() {
  const [articleText, setArticleText] = useState('');
  const [articleUrl, setArticleUrl] = useState('');
  const [selectedOutputs, setSelectedOutputs] = useState<string[]>(['bnbchain_x', 'personal_x']);
  const [results, setResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<Record<string, boolean>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const toggleOutput = (id: string) => {
    setSelectedOutputs(prev =>
      prev.includes(id) ? prev.filter(o => o !== id) : [...prev, id]
    );
  };

  const copyToClipboard = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(prev => ({ ...prev, [id]: true }));
    setTimeout(() => setCopied(prev => ({ ...prev, [id]: false })), 2000);
  };

  const generate = async () => {
    if (!articleText.trim()) {
      setError('Paste the article text first.');
      return;
    }
    if (selectedOutputs.length === 0) {
      setError('Select at least one output.');
      return;
    }
    setError('');
    setResults({});
    setIsGenerating(true);

    const userMessage = `ARTICLE URL: ${articleUrl || 'not provided'}

ARTICLE CONTENT:
${articleText}

Write the requested content following your instructions exactly.`;

    for (const outputId of selectedOutputs) {
      setLoading(prev => ({ ...prev, [outputId]: true }));
      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemPrompt: SYSTEM_PROMPTS[outputId],
            userMessage,
          }),
        });
        const data = await response.json();
        const text = data.content?.[0]?.text || data.error || 'Error generating content.';
        setResults(prev => ({ ...prev, [outputId]: text }));
      } catch {
        setResults(prev => ({ ...prev, [outputId]: 'Error — check console.' }));
      }
      setLoading(prev => ({ ...prev, [outputId]: false }));
    }
    setIsGenerating(false);
  };

  const clearAll = () => {
    setArticleText('');
    setArticleUrl('');
    setResults({});
    setError('');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0' }}>

      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '20px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img
            src="https://raw.githubusercontent.com/stefanocintioli-bot/bnb-chain-v0/main/logos/BNB_Chain_Logo_White.svg"
            alt="BNB Chain"
            style={{ height: '18px', width: 'auto' }}
          />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
            letterSpacing: '0.15em',
            borderLeft: '1px solid var(--border)',
            paddingLeft: '16px',
          }}>
            CONTENT AMP TOOL
          </span>
        </div>
        <span style={{
          fontSize: '0.7rem',
          color: 'var(--gold)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.1em',
        }}>
          LatAm Community
        </span>
      </header>

      {/* Main layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '0',
        minHeight: 'calc(100vh - 61px)',
      }}>

        {/* LEFT — Input panel */}
        <div style={{
          borderRight: '1px solid var(--border)',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px',
        }}>

          <div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.8rem, 3vw, 2.8rem)',
              fontWeight: 800,
              color: 'var(--text)',
              lineHeight: 1.1,
              marginBottom: '8px',
            }}>
              Amplify
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
              Paste article → select outputs → generate
            </p>
          </div>

          {/* URL input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              ARTICLE URL
            </label>
            <input
              type="text"
              value={articleUrl}
              onChange={e => setArticleUrl(e.target.value)}
              placeholder="https://..."
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: 'var(--text)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                outline: 'none',
                transition: 'border-color 150ms ease',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />
          </div>

          {/* Article text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              ARTICLE TEXT *
            </label>
            <textarea
              value={articleText}
              onChange={e => setArticleText(e.target.value)}
              placeholder="Paste the full article text here, or a summary from the Chrome extension..."
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '16px',
                color: 'var(--text)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                lineHeight: 1.7,
                resize: 'vertical',
                minHeight: '220px',
                flex: 1,
                outline: 'none',
                transition: 'border-color 150ms ease',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
            />
          </div>

          {/* Output selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              SELECT OUTPUTS
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {OUTPUT_TYPES.map(output => {
                const selected = selectedOutputs.includes(output.id);
                return (
                  <button
                    key={output.id}
                    onClick={() => toggleOutput(output.id)}
                    style={{
                      background: selected ? 'var(--gold-muted)' : 'var(--bg-card)',
                      border: selected ? '1px solid var(--gold)' : '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      color: selected ? 'var(--gold)' : 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 150ms ease',
                      lineHeight: 1.4,
                    }}
                  >
                    <div style={{ fontWeight: 500, marginBottom: '2px' }}>{output.label}</div>
                    <div style={{ fontSize: '0.65rem', opacity: 0.7 }}>{output.sublabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p style={{ fontSize: '0.8rem', color: '#ff6b6b', fontFamily: 'var(--font-mono)' }}>
              {error}
            </p>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={generate}
              disabled={isGenerating}
              style={{
                flex: 1,
                background: isGenerating ? 'var(--gold-muted)' : 'var(--gold)',
                border: 'none',
                borderRadius: '8px',
                padding: '14px 24px',
                color: '#0D0D0D',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '0.9rem',
                cursor: isGenerating ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 150ms ease',
                letterSpacing: '0.05em',
              }}
            >
              {isGenerating
                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating...</>
                : <><Zap size={16} /> Generate</>
              }
            </button>
            <button
              onClick={clearAll}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '14px 16px',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'all 150ms ease',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* RIGHT — Output panel */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto' }}>

          {Object.keys(results).length === 0 && !isGenerating && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              gap: '16px',
              opacity: 0.4,
            }}>
              <Zap size={40} color="var(--gold)" />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', letterSpacing: '0.1em' }}>
                OUTPUTS WILL APPEAR HERE
              </p>
            </div>
          )}

          {selectedOutputs.map((outputId, index) => {
            const output = OUTPUT_TYPES.find(o => o.id === outputId);
            const result = results[outputId];
            const isLoading = loading[outputId];
            if (!output) return null;

            return (
              <div
                key={outputId}
                className="animate-fade-in"
                style={{
                  animationDelay: `${index * 80}ms`,
                  background: 'var(--bg-card)',
                  border: isLoading
                    ? '1px solid var(--gold)'
                    : result
                    ? '1px solid var(--gold-border)'
                    : '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '24px',
                  transition: 'border-color 300ms ease',
                  animation: isLoading
                    ? 'goldPulse 1.5s ease infinite'
                    : undefined,
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                }}>
                  <div>
                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      color: 'var(--gold)',
                      marginBottom: '2px',
                    }}>
                      {output.label}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                      {output.sublabel}
                    </div>
                  </div>
                  {result && (
                    <button
                      onClick={() => copyToClipboard(outputId, result)}
                      style={{
                        background: copied[outputId] ? 'var(--gold-muted)' : 'transparent',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        padding: '6px 10px',
                        color: copied[outputId] ? 'var(--gold)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.7rem',
                        fontFamily: 'var(--font-mono)',
                        transition: 'all 150ms ease',
                      }}
                    >
                      {copied[outputId]
                        ? <><Check size={12} /> Copied</>
                        : <><Copy size={12} /> Copy</>
                      }
                    </button>
                  )}
                </div>

                {isLoading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                    <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>Generating...</span>
                  </div>
                )}

                {result && !isLoading && (
                  <div style={{
                    fontSize: '0.85rem',
                    lineHeight: 1.7,
                    color: 'var(--text)',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'var(--font-mono)',
                  }}>
                    {result}
                  </div>
                )}

                {!result && !isLoading && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    {output.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

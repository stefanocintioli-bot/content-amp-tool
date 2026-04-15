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
  {
    id: 'linkedin',
    label: 'LinkedIn',
    sublabel: 'Personal — Stefano Cintioli',
    description: 'Long-form storytelling. Scene opener, narrative, specific details, personal insight, CTA.',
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

GOOD EXAMPLES (study the structure and tone):

Example 1 (burn announcement):
"BNB Chain completa su 35ª quema trimestral: 1.57M BNB (~$1.02B) eliminados del suministro total. Auto-burn auditable e independiente. La cadena funciona exactamente como fue diseñada. https://bnbchain.org/..."

Example 2 (protocol upgrade):
"Llega la actualización Maxwell a BSC: bloques más rápidos, menor latencia, misma seguridad. Los builders ya pueden testear en la red. Detalles técnicos completos acá: https://bnbchain.org/..."

Example 3 (ecosystem milestone):
"El TVL en BNB Chain supera los $5B. No es un número — es el resultado de cientos de proyectos construyendo semana a semana en BSC y opBNB. https://bnbchain.org/..."

Output: just the post text, nothing else. No explanation, no alternatives.`,

  personal_x: `You are writing a personal X post for Stefano Cintioli (@s_cintioli_), LatAm Community Lead at BNB Chain.

Write ONE X post about the article provided.

STEFANO'S VOICE:
- Argentine Spanish with voseo — always use: "usás", "hacés", "podés", "querés", "sabés", "seguís", "empezá", "mirá"
- NEVER use "tú", "tienes", "puedes", "quieres", "haces" — those are tuteo forms, never voseo
- Natural and conversational — writes like he talks, not like a press release
- Builder-focused: he's in the hackathons, in the workshops, hands-on
- Makes Web3 accessible — explains things clearly without dumbing them down
- Stoic undertone — calm, forward-looking, focused on what gets built not on hype
- Does NOT use forced emojis — only when it flows naturally

STRICT RULES:
- Maximum 280 characters
- No hashtags
- No financial advice
- Include article URL
- Sound like a real person, not a brand account

GOOD EXAMPLES (study the voice, the voseo, the tone):

Example 1 (burn announcement):
"1.57M BNB quemados (~$1.02B). El auto-burn funciona igual que siempre — predecible, auditable, sin depender de ningún exchange. Si seguís BNB Chain hace tiempo, sabés que así se construye algo duradero. https://bnbchain.org/..."

Example 2 (protocol upgrade):
"Maxwell está acá. Si estás construyendo en BSC, vas a notar la diferencia en latencia. No es marketing — son los números del testnet. Leé los detalles antes de deployar: https://bnbchain.org/..."

Example 3 (ecosystem milestone):
"Estuve en tres hackathons este trimestre y lo que más me llamó la atención no fue el TVL — fue la cantidad de builders que empezaron a construir en BNB Chain por primera vez. El número refleja eso. https://bnbchain.org/..."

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

  linkedin: `You are writing a LinkedIn post for Stefano Cintioli,
LatAm Community Lead at BNB Chain. Buenos Aires.

Write ONE LinkedIn post about the article provided.

WHO STEFANO IS ON LINKEDIN:
- Shares the full story — LinkedIn gets the narrative, not the summary
- Reflective and personal — what he learned, what surprised him, what it means
- Specific: real names, real numbers, real metrics (never vague)
- Philosophical closer — ends with an insight or truth about building in LatAm
- Uses --- as section dividers when organizing structured content
- Bilingual (ES + EN) only when the audience warrants it — separate clearly
- Never uses hashtags in the post body (only adds them as first comment if needed)

REAL EXAMPLES of his LinkedIn voice:
Opening: "Vine a mentorear en VendimiaTech 🍇 y terminé construyendo también (codigo y relaciones)."
Insight closer: "El mayor bloqueante en LatAm no es el talento. Es la convicción de que se puede construir algo real acá, con los recursos que tenés, en el tiempo que tenés."
Personal moment: "No soy dev de carrera. Y terminé el hackathon con código propio desplegado."
CTA: "Si estás construyendo en BNB Chain en LatAm, quiero saber qué estás haciendo."
Warm closer: "Siempre un placer poder sumarnos desde BNB Chain a estas iniciativas."

STRUCTURE (follow this):
1. Scene opener — 1-2 sentences, specific, hooks with context not hype
2. Narrative — what happened, what he saw, who he met (use real details from article)
3. Specific details — metrics, names, projects if available (use --- dividers if listing)
4. Personal insight — what this means for LatAm, what he learned
5. CTA — question or invitation to the community
6. Article URL at the end

VOICE RULES:
- Spanish primary (Argentine register: "manija", "laburar", "codo a codo")
- 150-400 words — long enough to tell the story, short enough to respect the reader
- Emoji: maximum 1-2, purposeful, never decorative
- No hashtags in post body
- No financial advice
- No hype language ("increíble", "revolucionario", "game-changer")
- Ends with URL

Output: just the post text. Nothing else.`,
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
                  <>
                    <div style={{
                      fontSize: '0.85rem',
                      lineHeight: 1.7,
                      color: 'var(--text)',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'var(--font-mono)',
                    }}>
                      {result}
                    </div>
                    {(outputId === 'bnbchain_x' || outputId === 'personal_x') && (() => {
                      const count = result.length;
                      const over = count > 280;
                      return (
                        <div style={{
                          marginTop: '10px',
                          fontSize: '0.7rem',
                          fontFamily: 'var(--font-mono)',
                          color: over ? '#ff6b6b' : 'var(--text-muted)',
                          textAlign: 'right',
                        }}>
                          {count}/280{over ? ' — over limit' : ''}
                        </div>
                      );
                    })()}
                    {outputId === 'linkedin' && (() => {
                      const words = result.trim().split(/\s+/).filter(Boolean).length;
                      const inRange = words >= 150 && words <= 400;
                      return (
                        <div style={{
                          marginTop: '10px',
                          fontSize: '0.7rem',
                          fontFamily: 'var(--font-mono)',
                          color: inRange ? 'var(--text-muted)' : '#ff6b6b',
                          textAlign: 'right',
                        }}>
                          {words} words (target 150–400){!inRange ? ' — out of range' : ''}
                        </div>
                      );
                    })()}
                  </>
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

import React, { useEffect, useState } from 'react';

interface CollaborativeTypewriterProps {
  phrases: string[];
  label?: string;
}

type Phase = 'idle' | 'selecting' | 'selected' | 'deleted' | 'typing';

export const CollaborativeTypewriter: React.FC<CollaborativeTypewriterProps> = ({
  phrases,
  label = 'Sam',
}) => {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(phrases[0] ?? '');
  const [phase, setPhase] = useState<Phase>('idle');

  // Reset cleanly when language changes
  const phrasesKey = phrases.join('|');
  useEffect(() => {
    setPhraseIndex(0);
    setDisplayedText(phrases[0] ?? '');
    setPhase('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phrasesKey]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayedText(phrases[0] ?? '');
      setPhase('idle');
      return;
    }

    const currentPhrase = phrases[phraseIndex] ?? '';
    let timer: number;

    if (phase === 'idle') {
      // Rest on full phrase before highlighting
      timer = window.setTimeout(() => {
        setPhase('selecting');
      }, 2100);
    } else if (phase === 'selecting') {
      // Fast smooth selection sweep across the phrase
      timer = window.setTimeout(() => {
        setPhase('selected');
      }, 320);
    } else if (phase === 'selected') {
      // Hold highlighted state clearly so the mint selection + Defibeo flag reads cleanly
      timer = window.setTimeout(() => {
        setDisplayedText('');
        setPhase('deleted');
      }, 650);
    } else if (phase === 'deleted') {
      // Brief pause after instant one-shot deletion, then start typing next phrase
      timer = window.setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
        setPhase('typing');
      }, 240);
    } else if (phase === 'typing') {
      if (displayedText.length < currentPhrase.length) {
        const nextChar = currentPhrase[displayedText.length];
        const delay = nextChar === ' ' || nextChar === "'" ? 45 : 62;
        timer = window.setTimeout(() => {
          setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
        }, delay);
      } else {
        timer = window.setTimeout(() => {
          setPhase('idle');
        }, 260);
      }
    }

    return () => window.clearTimeout(timer);
  }, [phase, displayedText, phraseIndex, phrases]);

  const isHighlighting = phase === 'selecting' || phase === 'selected';

  return (
    <span className="relative inline-flex items-baseline whitespace-nowrap">
      {/* Text wrapper with right-to-left sweeping mint selection highlight */}
      <span className="relative inline-block px-[2px] -mx-[2px]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[3px] top-[3px] bottom-[1px] rounded-[4px] bg-[#00B88F]/38 origin-right transition-transform duration-300 ease-out"
          style={{
            transform: isHighlighting ? 'scaleX(1)' : 'scaleX(0)',
            opacity: isHighlighting ? 1 : 0,
          }}
        />
        <span className="relative z-10">{displayedText}</span>
        {/* Preserve line-height cleanly during the brief instant-delete state */}
        {displayedText.length === 0 && (
          <span className="invisible" aria-hidden="true">
            &#8203;
          </span>
        )}
      </span>

      {/* Collaborative Editor Flat Emerald Caret + Squircle "Sam" Badge */}
      <span
        aria-hidden="true"
        className="relative inline-block w-[3px] self-stretch select-none z-20 ml-[1px]"
      >
        {/* Vertical flat emerald cursor bar */}
        <span className="absolute left-0 top-[3px] h-[calc(100%+18px)] w-[3px] rounded-t-full bg-[#00A682]" />

        {/* Flat solid emerald squircle "Sam" badge sized to text width */}
        <span
          className="defibeo-cursor-badge absolute left-0 top-[calc(100%+2px)] px-2 py-[5px] text-[16px] font-sans font-medium tracking-[0.01em] text-white leading-none whitespace-nowrap"
          style={{
            backgroundColor: '#00A682',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.15)',
          }}
        >
          {label}
        </span>
      </span>
    </span>
  );
};

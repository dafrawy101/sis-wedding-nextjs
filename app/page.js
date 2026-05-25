'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PETAL_EMOJIS = ['🌸', '🌺', '🌼', '✿', '❀', '🌷'];
const PETAL_COUNT = 18;
const OPEN_DELAY_MS = 2400;

export default function EnvelopePage() {
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [petals, setPetals] = useState([]);
  const [burstPetals, setBurstPetals] = useState([]);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    // Initial floating petals
    const initialPetals = Array.from({ length: PETAL_COUNT }).map((_, i) => ({
      id: `initial-${i}`,
      emoji: PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)],
      startX: Math.random() * 100,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 10,
      size: 0.7 + Math.random() * 0.8,
    }));
    setPetals(initialPetals);
  }, []);

  const openEnvelope = () => {
    if (isOpening) return;
    setIsOpening(true);

    setTimeout(() => {
      setIsOpened(true);
    }, 900);

    // Burst petals
    const newBurstPetals = Array.from({ length: 12 }).map((_, i) => ({
      id: `burst-${i}-${Date.now()}`,
      emoji: PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)],
      startX: 30 + Math.random() * 40,
      bottom: 20 + Math.random() * 20,
      duration: 3 + Math.random() * 4,
      size: 1 + Math.random(),
    }));
    setBurstPetals(newBurstPetals);

    // Redirect
    setTimeout(() => {
      setTransitioning(true);
    }, OPEN_DELAY_MS);

    setTimeout(() => {
      router.push('/wedding');
    }, OPEN_DELAY_MS + 800);
  };

  return (
    <div className="envelope-page">
      {/* Petals container */}
      <div id="petals-container">
        {petals.map((p) => (
          <span
            key={p.id}
            className="petal-el"
            style={{
              left: `${p.startX}%`,
              bottom: '-40px',
              fontSize: `${p.size}rem`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          >
            {p.emoji}
          </span>
        ))}
        {burstPetals.map((p) => (
          <span
            key={p.id}
            className="petal-el"
            style={{
              left: `${p.startX}%`,
              bottom: `${p.bottom}%`,
              fontSize: `${p.size}rem`,
              animationDuration: `${p.duration}s`,
              animationDelay: '0s',
              opacity: 1,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      <div className="envelope-scene" id="envelopeScene">
        <p className="hint-text" id="hintText">
          <span className="hint-icon">✉</span>
          You have a letter
        </p>

        <div className="envelope-wrapper" id="envelopeWrapper">
          <div
            className={`envelope ${isOpening ? 'opening' : ''} ${isOpened ? 'opened' : ''}`}
            id="envelope"
            style={{ transform: isOpening ? 'none' : '' }}
          >
            <div className="envelope-back"></div>

            <div className="envelope-body">
              <div className="envelope-body-left"></div>
              <div className="envelope-body-right"></div>
              <div className="envelope-body-bottom"></div>
            </div>

            <div className="envelope-flap" id="envelopeFlap">
              <div className="flap-inner"></div>
            </div>

            <div
              className={`wax-seal ${isOpening ? 'hidden' : ''}`}
              id="waxSeal"
              role="button"
              aria-label="Tap to open invitation"
              tabIndex="0"
              onClick={openEnvelope}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openEnvelope();
                }
              }}
            >
              <div className="seal-ring"></div>
              <div className="seal-ring seal-ring-2"></div>
              <div className="seal-monogram">
                F<span>&amp;</span>Y
              </div>
            </div>

            <div className="envelope-letter" id="envelopeLetter">
              <div className="letter-content">
                <p className="letter-small">Together with their families</p>
                <h1 className="letter-names display">
                  Farida <span>&amp;</span> Yossef
                </h1>
                <p className="letter-small">request the pleasure of your company</p>
                <div className="letter-date">June 6, 2026</div>
              </div>
            </div>
          </div>
        </div>

        <div className={`tap-prompt ${isOpening ? 'hidden' : ''}`} id="tapPrompt">
          <div className="tap-circle"></div>
          <p>Tap the seal to open</p>
        </div>
      </div>

      <div className={`page-transition ${transitioning ? 'active' : ''}`} id="pageTransition"></div>
    </div>
  );
}

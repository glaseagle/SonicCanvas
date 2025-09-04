
'use client';

import React from 'react';
import type { PostItType } from '@/lib/types';
import { POST_IT_BG_COLORS } from '@/lib/colors';

type StandingWaveProps = {
  postIt: PostItType;
};

// Map colors to wave properties
// Slower duration = more spread out waves
const colorToWaveProps: { [color: string]: { count: number; baseDuration: number } } = {
  [POST_IT_BG_COLORS[0]]: { count: 2, baseDuration: 0.66 }, // Peach
  [POST_IT_BG_COLORS[1]]: { count: 3, baseDuration: 0.58 }, // Mint
  [POST_IT_BG_COLORS[2]]: { count: 4, baseDuration: 0.5 }, // Lavender
  [POST_IT_BG_COLORS[3]]: { count: 5, baseDuration: 0.42 }, // Pink
  [POST_IT_BG_COLORS[4]]: { count: 6, baseDuration: 0.33 }, // Yellow
  [POST_IT_BG_COLORS[5]]: { count: 7, baseDuration: 0.25 }, // Blue
};

export default function StandingWave({ postIt }: StandingWaveProps) {
  const { color, text, x, y, size = 150 } = postIt;
  
  const noteRadius = size / 2;
  const textLength = text.length;

  // Longer text = larger radius and longer fade time
  const waveDistance = Math.min(50 + textLength * 2, 400);
  const durationModifier = 1 + textLength / 100;

  const { count, baseDuration } = colorToWaveProps[color] || { count: 1, baseDuration: 1 };
  const animationDuration = baseDuration * durationModifier;

  const waveContainerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${x + noteRadius}px`,
    top: `${y + noteRadius}px`,
    transform: 'translate(-50%, -50%)',
    width: '1px',
    height: '1px',
  };

  return (
    <div style={waveContainerStyle}>
      {Array.from({ length: count }).map((_, i) => {
        const waveStyle: React.CSSProperties = {
          '--wave-color': color,
          '--start-size': `${size}px`,
          '--end-size': `${size + waveDistance}px`,
          '--animation-duration': `${animationDuration}s`,
          animationDelay: `${(i * animationDuration) / count}s`,
        } as React.CSSProperties;

        return (
          <div
            key={i}
            className="wave-circle"
            style={waveStyle}
          />
        );
      })}
    </div>
  );
}

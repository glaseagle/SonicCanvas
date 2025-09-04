
'use client';

import React from 'react';
import type { PostItType } from '@/lib/types';
import { POST_IT_BG_COLORS } from '@/lib/colors';

type StandingWaveProps = {
  postIt: PostItType;
};

// Map colors to a density multiplier
const colorToWaveDensity: { [color: string]: number } = {
  [POST_IT_BG_COLORS[0]]: 1.0, // Peach
  [POST_IT_BG_COLORS[1]]: 1.1, // Mint
  [POST_IT_BG_COLORS[2]]: 1.2, // Lavender
  [POST_IT_BG_COLORS[3]]: 1.3, // Pink
  [POST_IT_BG_COLORS[4]]: 1.4, // Yellow
  [POST_IT_BG_COLORS[5]]: 1.5, // Blue
};

const WAVE_BASE_SPEED = 10; // Base duration in seconds for the animation
const WAVE_BASE_DISTANCE = 300; // Base distance in pixels waves will travel
const WAVE_BASE_COUNT = 2; // The minimum number of waves for any note

export default function StandingWave({ postIt }: StandingWaveProps) {
  const { color, text, x, y, size = 150 } = postIt;
  
  const noteRadius = size / 2;
  const textLength = text.length;

  // Longer text = farther distance
  const waveDistance = WAVE_BASE_DISTANCE + textLength * 5;
  
  // Wave count is based on text length and color
  const densityMultiplier = colorToWaveDensity[color] || 1;
  const count = Math.floor(WAVE_BASE_COUNT + (textLength / 20) * densityMultiplier);

  const animationDuration = WAVE_BASE_SPEED;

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


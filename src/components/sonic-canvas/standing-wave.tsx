
'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { PostItType } from '@/lib/types';
import { POST_IT_BG_COLORS } from '@/lib/colors';

type StandingWaveProps = {
  postIt: PostItType;
};

// Map colors to animation durations (frequencies)
const colorToFrequency: { [color: string]: number } = {
  [POST_IT_BG_COLORS[0]]: 4, // Peach
  [POST_IT_BG_COLORS[1]]: 5, // Mint
  [POST_IT_BG_COLORS[2]]: 6, // Lavender
  [POST_IT_BG_COLORS[3]]: 7, // Pink
  [POST_IT_BG_COLORS[4]]: 8, // Yellow
  [POST_IT_BG_COLORS[5]]: 9, // Blue
};

export default function StandingWave({ postIt }: StandingWaveProps) {
  const noteRadius = 225 / 2;
  const textLength = postIt.text.length;
  // Calculate wave distance based on text length. Min 50, max 200.
  const waveDistance = Math.min(50 + textLength * 2, 300);
  const animationDuration = colorToFrequency[postIt.color] || 5;

  const waveStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${postIt.x + noteRadius}px`,
    top: `${postIt.y + noteRadius}px`,
    transform: 'translate(-50%, -50%)',
    '--wave-color': postIt.color,
    '--wave-distance': `${waveDistance}px`,
    '--animation-duration': `${animationDuration}s`,
  } as React.CSSProperties;

  return (
    <div style={waveStyle} className="w-0 h-0">
      <div className="absolute w-[225px] h-[225px] rounded-full wave-circle" />
    </div>
  );
}

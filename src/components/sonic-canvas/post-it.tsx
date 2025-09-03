'use client';

import type { MouseEvent } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PostItType } from '@/lib/types';

type PostItProps = {
  postIt: PostItType;
  onDragEnd: (id: string, position: { x: number; y: number }) => void;
};

export default function PostIt({ postIt, onDragEnd }: PostItProps) {
  const [position, setPosition] = useState({ x: postIt.x, y: postIt.y });
  const [isDragging, setIsDragging] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setIsMounted(true), 10);
    audioRef.current = new Audio(postIt.audioUrl);
    audioRef.current.onended = () => setIsPlaying(false);
    return () => {
      clearTimeout(timeout);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
      }
    };
  }, [postIt.audioUrl]);
  
  // Update internal position if props change (e.g., on reset)
  useEffect(() => {
    setPosition({ x: postIt.x, y: postIt.y });
  }, [postIt.x, postIt.y]);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (!nodeRef.current) return;
    setIsDragging(true);
    const rect = nodeRef.current.getBoundingClientRect();
    dragStartOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStartOffset.current.x,
      y: e.clientY - dragStartOffset.current.y,
    });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    onDragEnd(postIt.id, position);
  };
  
  useEffect(() => {
    const moveHandler = (e: globalThis.MouseEvent) => handleMouseMove(e as unknown as MouseEvent);
    const upHandler = (e: globalThis.MouseEvent) => handleMouseUp();

    if (isDragging) {
      window.addEventListener('mousemove', moveHandler);
      window.addEventListener('mouseup', upHandler);
    }
    return () => {
      window.removeEventListener('mousemove', moveHandler);
      window.removeEventListener('mouseup', upHandler);
    };
  }, [isDragging, onDragEnd]);


  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      audioRef.current!.currentTime = 0;
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div
      ref={nodeRef}
      data-post-it="true"
      className={cn(
        'absolute w-[250px] h-auto shadow-lg cursor-grab transition-all duration-300 ease-in-out',
        isDragging && 'cursor-grabbing scale-105 shadow-2xl z-20',
        isMounted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
      )}
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
    >
      <Card
        className="h-full flex flex-col"
        style={{ backgroundColor: postIt.color }}
        onMouseDown={handleMouseDown}
      >
        <CardContent className="p-4 flex-grow text-stone-800">
          <p>{postIt.text}</p>
        </CardContent>
        <CardFooter className="p-2 pt-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={togglePlay}
            onMouseDown={(e) => e.stopPropagation()}
            className="text-stone-600 hover:bg-black/10 hover:text-stone-800"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span className="sr-only">Play audio</span>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

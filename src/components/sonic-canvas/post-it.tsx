
'use client';

import type { MouseEvent } from 'react';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, Palette } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';
import type { PostItType } from '@/lib/types';
import { POST_IT_BG_COLORS } from '@/lib/colors';

type PostItProps = {
  postIt: PostItType;
  onDragEnd: (id: string, position: { x: number; y: number }) => void;
  onColorChange: (id: string, color: string) => void;
  onSizeChange: (id: string, size: number) => void;
};

export default function PostIt({ postIt, onDragEnd, onColorChange, onSizeChange }: PostItProps) {
  const [position, setPosition] = useState({ x: postIt.x, y: postIt.y });
  const [isDragging, setIsDragging] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);

  const noteSize = useMemo(() => {
    const size = Math.max(120, 100 + postIt.text.length * 1.5);
    return Math.min(size, 400); // Set a max size
  }, [postIt.text]);

  useEffect(() => {
    onSizeChange(postIt.id, noteSize);
  }, [noteSize, postIt.id, onSizeChange]);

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
  
  useEffect(() => {
    setPosition({ x: postIt.x, y: postIt.y });
  }, [postIt.x, postIt.y]);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if (!nodeRef.current || (e.target as HTMLElement).closest('[data-color-picker="true"]')) return;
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
    const newX = e.clientX - dragStartOffset.current.x;
    const newY = e.clientY - dragStartOffset.current.y;
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = (e: MouseEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    const newX = e.clientX - dragStartOffset.current.x;
    const newY = e.clientY - dragStartOffset.current.y;
    onDragEnd(postIt.id, { x: newX, y: newY });
  };
  
  useEffect(() => {
    const moveHandler = (e: globalThis.MouseEvent) => handleMouseMove(e as unknown as MouseEvent);
    const upHandler = (e: globalThis.MouseEvent) => handleMouseUp(e as unknown as MouseEvent);

    if (isDragging) {
      window.addEventListener('mousemove', moveHandler);
      window.addEventListener('mouseup', upHandler);
    }
    return () => {
      window.removeEventListener('mousemove', moveHandler);
      window.removeEventListener('mouseup', upHandler);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
        'absolute rounded-full shadow-lg cursor-grab transition-all duration-300 ease-in-out z-10',
        isDragging && 'cursor-grabbing scale-105 shadow-2xl z-20',
        isMounted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
      )}
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        width: `${noteSize}px`,
        height: `${noteSize}px`,
       }}
    >
      <Card
        className="h-full w-full rounded-full flex flex-col items-center justify-center overflow-hidden"
        style={{ backgroundColor: postIt.color }}
        onMouseDown={handleMouseDown}
      >
        <CardContent className="p-8 pt-6 flex-grow text-stone-800 text-center flex items-center justify-center">
          <p>{postIt.text}</p>
        </CardContent>
        <CardFooter className="p-3 pt-0 flex justify-center items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={togglePlay}
            onMouseDown={(e) => e.stopPropagation()}
            className="text-stone-600 hover:bg-black/10 hover:text-stone-800 rounded-full"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span className="sr-only">Play audio</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button
                variant="ghost"
                size="icon"
                data-color-picker="true"
                onMouseDown={(e) => e.stopPropagation()}
                className="text-stone-600 hover:bg-black/10 hover:text-stone-800 rounded-full"
              >
                <Palette className="h-4 w-4" />
                <span className="sr-only">Change color</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent onMouseDown={(e) => e.stopPropagation()}>
              <div className="grid grid-cols-3 gap-2 p-2">
              {POST_IT_BG_COLORS.map(color => (
                <DropdownMenuItem
                  key={color}
                  className="cursor-pointer"
                  onSelect={() => onColorChange(postIt.id, color)}
                >
                   <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: color }} />
                </DropdownMenuItem>
              ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

        </CardFooter>
      </Card>
    </div>
  );
}


'use client';

import type { MouseEvent } from 'react';
import React, from 'react';
import { useState, useRef, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { transcribeAudioToText } from '@/ai/flows/transcribe-audio-to-text';
import { summarizePostIts } from '@/ai/flows/summarize-post-its';
import { organizeBySimilarity } from '@/ai/flows/organize-by-similarity';

// Initialize Firebase
import '@/lib/firebase';

import type { PostItType } from '@/lib/types';
import { getNextColor, POST_IT_BG_COLORS } from '@/lib/colors';

import Header from '@/components/sonic-canvas/header';
import PostIt from '@/components/sonic-canvas/post-it';
import RecorderIndicator from '@/components/sonic-canvas/recorder-indicator';
import StandingWave from '@/components/sonic-canvas/standing-wave';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"


type RecordingState = {
  status: 'idle' | 'permission' | 'recording' | 'transcribing';
  position: { x: number; y: number } | null;
  error?: string;
  timer?: number;
};

const RECORDING_DURATION = 10000; // 10 seconds
const calculateNoteSize = (text: string) => Math.min(Math.max(150, 100 + text.length * 2), 400);


export default function Home() {
  const [postIts, setPostIts] = useState<PostItType[]>([]);
  const [recordingState, setRecordingState] = useState<RecordingState>({ status: 'idle', position: null });
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const { toast } = useToast();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  };

  const startRecording = async (x: number, y: number) => {
    if (recordingState.status !== 'idle') return;

    setRecordingState({ status: 'permission', position: { x, y } });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setRecordingState(prev => ({ ...prev, status: 'transcribing' }));
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const { transcription } = await transcribeAudioToText({ audioDataUri: base64Audio });
            
            if (transcription) {
              const newPostIt: PostItType = {
                id: crypto.randomUUID(),
                text: transcription,
                audioUrl: audioUrl,
                color: getNextColor(),
                x: x - 112, // center post-it on click
                y: y - 112,
                initialX: x - 112,
                initialY: y - 112,
                size: calculateNoteSize(transcription),
              };
              setPostIts(prev => [...prev, newPostIt]);
            } else {
               toast({
                variant: "destructive",
                title: "Transcription Failed",
                description: "Could not transcribe the audio. Please try again.",
              });
            }
          } catch (error) {
            console.error('Transcription error:', error);
            toast({
              variant: "destructive",
              title: "Transcription Error",
              description: "An error occurred during transcription.",
            });
          } finally {
            setRecordingState({ status: 'idle', position: null });
            stream.getTracks().forEach(track => track.stop());
          }
        };
      };

      mediaRecorderRef.current.start();
      setRecordingState({ status: 'recording', position: { x, y }, timer: RECORDING_DURATION / 1000 });

      recordingIntervalRef.current = setInterval(() => {
        setRecordingState(prev => ({...prev, timer: Math.max(0, (prev.timer || 0) - 1)}));
      }, 1000);

      recordingTimeoutRef.current = setTimeout(stopRecording, RECORDING_DURATION);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description: "Please allow microphone access to record your thoughts.",
      });
      setRecordingState({ status: 'idle', position: null, error: 'Permission denied' });
    }
  };

  const handleCanvasClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('[data-post-it="true"]')) {
      return;
    }
    stopRecording(); 
    startRecording(e.clientX, e.clientY);
  };

  const handleUpdatePostItPosition = (id: string, newPosition: { x: number; y: number }) => {
    setPostIts(prev => prev.map(p => p.id === id ? { ...p, x: newPosition.x, y: newPosition.y } : p));
  };

  const handleUpdatePostItColor = (id: string, color: string) => {
    setPostIts(prev => prev.map(p => (p.id === id ? { ...p, color } : p)));
  };

  const handleResetPositions = () => {
    setPostIts(prev => prev.map(p => ({ ...p, x: p.initialX, y: p.initialY })));
     toast({
      title: "Positions Reset",
      description: "All notes have been returned to their original positions.",
    });
  };

  const handleSummarize = async () => {
    const texts = postIts.map(p => p.text).filter(Boolean);
    if (texts.length === 0) {
      toast({
        title: "Nothing to Summarize",
        description: "Create some notes first before summarizing.",
      });
      return;
    }

    setIsSummaryLoading(true);
    try {
      const result = await summarizePostIts({ postItTexts: texts });
      setSummary(result.summary);
    } catch (error) {
      console.error("Summarization error:", error);
      toast({
        variant: "destructive",
        title: "Summarization Failed",
        description: "Could not generate a summary. Please try again later.",
      });
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const repositionNotes = (newNotes: PostItType[]) => {
    const PADDING = 40;
    let currentX = PADDING;
    let currentY = 100;
    const windowWidth = window.innerWidth;

    const repositionedNotes = newNotes.map(note => {
      const noteDiameter = note.size || 225;
        if (currentX + noteDiameter + PADDING > windowWidth) {
            currentX = PADDING;
            currentY += noteDiameter + PADDING;
        }

        const newPosition = { x: currentX, y: currentY };
        currentX += noteDiameter + PADDING;

        return { ...note, ...newPosition };
    });
    setPostIts(repositionedNotes);
  };

  const handleOrganizeByColor = () => {
    const sorted = [...postIts].sort((a, b) => {
        const aIndex = POST_IT_BG_COLORS.indexOf(a.color);
        const bIndex = POST_IT_BG_COLORS.indexOf(b.color);
        return aIndex - bIndex;
    });
    repositionNotes(sorted);
    toast({ title: "Organized by Color" });
  };

  const handleOrganizeByWordCount = () => {
    const sorted = [...postIts].sort((a, b) => {
        return a.text.split(' ').length - b.text.split(' ').length;
    });
    repositionNotes(sorted);
    toast({ title: "Organized by Word Count" });
  };

  const handleOrganizeBySimilarity = async () => {
    if (postIts.length < 2) {
        toast({ title: "Not enough notes to organize by similarity."});
        return;
    }
    setIsSummaryLoading(true);
    try {
        const { orderedNotes } = await organizeBySimilarity({ notes: postIts.map(p => ({...p, audioUrl: ''})) });
        const postItMap = new Map(postIts.map(p => [p.id, p]));
        const sorted = orderedNotes.map(id => postItMap.get(id)!);
        repositionNotes(sorted);
        toast({ title: "Organized by Similarity" });
    } catch (error) {
        console.error("Similarity organization error:", error);
        toast({ variant: "destructive", title: "Organization Failed" });
    } finally {
        setIsSummaryLoading(false);
    }
  };

  const handleOrganizeRandomly = () => {
      const shuffled = [...postIts].sort(() => Math.random() - 0.5);
      repositionNotes(shuffled);
      toast({ title: "Organized Randomly" });
  };


  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <Header
        onSummarize={handleSummarize}
        onReset={handleResetPositions}
        isSummaryLoading={isSummaryLoading}
        onOrganizeByColor={handleOrganizeByColor}
        onOrganizeByWordCount={handleOrganizeByWordCount}
        onOrganizeBySimilarity={handleOrganizeBySimilarity}
        onOrganizeRandomly={handleOrganizeRandomly}
      />
      <main className="flex-1 w-full h-full relative cursor-crosshair" onClick={handleCanvasClick}>
        {postIts.map(postIt => (
            <StandingWave key={`wave-${postIt.id}`} postIt={postIt} />
        ))}
        {postIts.map(postIt => (
          <PostIt
            key={postIt.id}
            postIt={postIt}
            onDragEnd={handleUpdatePostItPosition}
            onColorChange={handleUpdatePostItColor}
          />
        ))}

        {['permission', 'recording', 'transcribing'].includes(recordingState.status) && recordingState.position && (
          <RecorderIndicator
            status={recordingState.status}
            position={recordingState.position}
            timer={recordingState.timer}
          />
        )}
      </main>
      <AlertDialog open={!!summary} onOpenChange={() => setSummary(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Thematic Summary</AlertDialogTitle>
            <AlertDialogDescription>
              {summary || "Loading summary..."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setSummary(null)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

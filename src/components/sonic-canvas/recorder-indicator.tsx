'use client';

import { Mic, Loader2 } from 'lucide-react';

type RecorderIndicatorProps = {
  status: 'permission' | 'recording' | 'transcribing';
  position: { x: number; y: number };
  timer?: number;
};

export default function RecorderIndicator({ status, position, timer }: RecorderIndicatorProps) {
  const styles: React.CSSProperties = {
    position: 'absolute',
    left: `${position.x}px`,
    top: `${position.y}px`,
    transform: 'translate(-50%, -50%)',
  };

  const getStatusContent = () => {
    switch (status) {
      case 'permission':
        return (
          <>
            <Mic className="h-8 w-8 text-primary" />
            <p className="text-xs text-primary mt-2">Requesting permission...</p>
          </>
        );
      case 'recording':
        return (
          <div className="relative flex items-center justify-center h-20 w-20">
            <div className="absolute inset-0 rounded-full bg-accent opacity-50 animate-ping"></div>
            <div className="relative rounded-full bg-background p-4 shadow-lg">
                <Mic className="h-8 w-8 text-destructive" />
            </div>
            {timer !== undefined && (
                <div className="absolute -bottom-2 text-xs font-mono bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
                    {timer}s
                </div>
            )}
          </div>
        );
      case 'transcribing':
        return (
          <>
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-xs text-primary mt-2">Transcribing...</p>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div style={styles} className="z-20 flex flex-col items-center">
      {getStatusContent()}
    </div>
  );
}

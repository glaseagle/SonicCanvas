'use client';

import { Sparkles, Undo2, Loader2, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type HeaderProps = {
  onSummarize: () => void;
  onReset: () => void;
  isSummaryLoading: boolean;
};

export default function Header({ onSummarize, onReset, isSummaryLoading }: HeaderProps) {
  return (
    <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-transparent">
      <h1 className="text-2xl font-bold text-primary">Sonic Canvas</h1>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon">
            <Menu className="h-4 w-4" />
             <span className="sr-only">Open Menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onSummarize} disabled={isSummaryLoading}>
            {isSummaryLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            <span>Summarize Themes</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onReset}>
            <Undo2 className="mr-2 h-4 w-4" />
            <span>Reset Positions</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

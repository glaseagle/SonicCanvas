
'use client';

import { Sparkles, Undo2, Loader2, Menu, Palette, Sigma, Shuffle, BarChartBig } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu"

type HeaderProps = {
  onSummarize: () => void;
  onReset: () => void;
  isSummaryLoading: boolean;
  onOrganizeByColor: () => void;
  onOrganizeByWordCount: () => void;
  onOrganizeBySimilarity: () => void;
  onOrganizeRandomly: () => void;
};

export default function Header({ onSummarize, onReset, isSummaryLoading, onOrganizeByColor, onOrganizeByWordCount, onOrganizeBySimilarity, onOrganizeRandomly }: HeaderProps) {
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
           <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Palette className="mr-2 h-4 w-4" />
              <span>Organize</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={onOrganizeByColor}>
                <Palette className="mr-2 h-4 w-4" />
                <span>By Color</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onOrganizeByWordCount}>
                <BarChartBig className="mr-2 h-4 w-4" />
                <span>By Word Count</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={onOrganizeBySimilarity}>
                <Sigma className="mr-2 h-4 w-4" />
                <span>By Similarity</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onOrganizeRandomly}>
                <Shuffle className="mr-2 h-4 w-4" />
                <span>Randomly</span>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onReset}>
            <Undo2 className="mr-2 h-4 w-4" />
            <span>Reset Positions</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

    
"use client";

import type { LucideIcon } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";

interface FeatureAccordionProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  value: string;
  isLoading?: boolean;
  disabled?: boolean;
  onOpenChange?: (value: string) => void;
}

export function FeatureAccordion({
  title,
  icon: Icon,
  children,
  value,
  isLoading = false,
  disabled = false,
  onOpenChange,
}: FeatureAccordionProps) {
  
  const handleTriggerClick = () => {
    if (onOpenChange) {
      onOpenChange(value);
    }
  };

  return (
    <AccordionItem value={value} className="bg-card/50 rounded-lg shadow-md mb-4 border border-border" disabled={disabled}>
      <AccordionTrigger 
        className="p-4 hover:no-underline disabled:opacity-50"
        onClick={handleTriggerClick}
        disabled={disabled}
        aria-disabled={disabled}
      >
        <div className="flex items-center space-x-3">
          <Icon className="w-8 h-8 text-primary" />
          <span className="text-xl font-semibold text-foreground">{title}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="p-4 text-foreground/90">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          children
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

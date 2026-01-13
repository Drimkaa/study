"use client";

import { useState, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionItemProps {
  title: string;
  children: ReactNode;
  isOpen?: boolean;
  onToggle?: () => void;
}

export function AccordionItem({
  title,
  children,
  isOpen = false,
  onToggle,
}: AccordionItemProps) {
  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
      >
        <span className="font-medium text-slate-900 dark:text-slate-50">
          {title}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="p-4 pt-0 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
          {children}
        </div>
      </div>
    </div>
  );
}

interface AccordionProps {
  items: { id: string | number; title: string; content: ReactNode }[];
  allowMultiple?: boolean;
}

export function Accordion({ items, allowMultiple = true }: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<string | number>>(new Set());

  const toggleItem = (id: string | number) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        if (!allowMultiple) {
          newSet.clear();
        }
        newSet.add(id);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setOpenItems(new Set(items.map((item) => item.id)));
  };

  const collapseAll = () => {
    setOpenItems(new Set());
  };

  const allExpanded = openItems.size === items.length;

  return (
    <div>
      {/* Controls */}
      <div className="flex justify-end mb-4">
        <button
          onClick={allExpanded ? collapseAll : expandAll}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          {allExpanded ? "Свернуть все" : "Развернуть все"}
        </button>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <AccordionItem
            key={item.id}
            title={item.title}
            isOpen={openItems.has(item.id)}
            onToggle={() => toggleItem(item.id)}
          >
            {item.content}
          </AccordionItem>
        ))}
      </div>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';

interface TypewriterTextProps {
  text: string;
  speed?: number;
  animate?: boolean;
}

export default function TypewriterText({ text }: TypewriterTextProps) {
  const displayedText = text;

  // Helper functions to render structured paragraphs and formatting
  const parseBold = (inputText: string) => {
    const parts = inputText.split('**');
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-extrabold text-white">{part}</strong>;
      }
      return part;
    });
  };

  const renderLine = (line: string, lineKey: number) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineKey} className="h-2" />;
    }

    // List item check
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = line.substring(line.indexOf(' ') + 1);
      return (
        <span key={lineKey} className="flex items-start gap-2 pl-3 my-1">
          <span className="text-red-500 mt-1.5 select-none text-[10px]">▪</span>
          <span className="text-[13px] text-[#e0e0f0] leading-relaxed">
            {parseBold(content)}
          </span>
        </span>
      );
    }

    return (
      <p key={lineKey} className="text-[13px] text-[#e0e0f0] leading-relaxed whitespace-pre-wrap">
        {parseBold(line)}
      </p>
    );
  };

  const lines = displayedText.split('\n');

  return (
    <div className="space-y-2 text-left">
      {lines.map((line, idx) => renderLine(line, idx))}
    </div>
  );
}

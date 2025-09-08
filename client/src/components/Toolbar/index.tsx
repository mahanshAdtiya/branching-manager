import React from 'react';
import { useDnD } from './DnDContext';
import tools from '@/data/data';
import {type VideoNode} from '@/types/type' 

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { useResolvedTheme } from '@/hooks/useResolvedTheme';

const ToolBar: React.FC = () => {
  const [_, setType] = useDnD();
  const theme = useResolvedTheme();
  const isDark = theme === 'dark';

  const onDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    type: VideoNode['type']
  ) => {
    setType(type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <TooltipProvider>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
        <div
          className={`border shadow-md rounded-lg flex items-center overflow-hidden transition-colors duration-300 ${
            isDark ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`flex items-center gap-1 px-2 py-1 border-r transition ${
              isDark ? 'border-zinc-700' : 'border-gray-300'
            }`}
          >
            <button
              className={`w-10 h-10 flex items-center justify-center rounded-md transition hover:${
                isDark ? 'bg-zinc-800' : 'bg-gray-100'
              }`}
            >
              <img
                src="/hearts_desire_logo.svg"
                alt="Logo"
                className="w-8 h-8"
              />
            </button>
          </div>

          <div className="flex items-center gap-4 px-5 py-2">
            {tools.map((tool) => (
              <Tooltip key={tool.action}>
                <TooltipTrigger asChild>
                  <div
                    draggable
                    onDragStart={(e) => onDragStart(e, tool.action)}
                    className={`flex flex-col items-center justify-center cursor-grab p-2 rounded-lg transition-colors duration-200 ${
                      isDark
                        ? 'hover:bg-zinc-800 text-zinc-300'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <tool.icon className="w-7 h-7" />
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={8}>
                  {tool.label}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default ToolBar;

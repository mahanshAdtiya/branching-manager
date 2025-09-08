import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { ReactNode } from 'react';

interface AnimatedToggleProps {
  isOn: boolean;
  onToggle: () => void;
  tooltipOn: string;
  tooltipOff: string;
  iconOn: ReactNode;
  iconOff: ReactNode;
}

const AnimatedToggle = ({
  isOn,
  onToggle,
  tooltipOn,
  tooltipOff,
  iconOn,
  iconOff,
}: AnimatedToggleProps) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          className="relative rounded-xl border-border transition-colors duration-200"
        >
          <AnimatePresence initial={false} mode="wait">
            {isOn ? (
              <motion.div
                key="on"
                initial={{ opacity: 0, scale: 0.8, rotate: -90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: 90 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                {iconOn}
              </motion.div>
            ) : (
              <motion.div
                key="off"
                initial={{ opacity: 0, scale: 0.8, rotate: 90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: -90 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                {iconOff}
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </TooltipTrigger>

      <TooltipContent side="top" sideOffset={8}>
        {isOn ? tooltipOn : tooltipOff}
      </TooltipContent>
    </Tooltip>
  );
};

export default AnimatedToggle;

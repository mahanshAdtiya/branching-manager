import { Clock, Timer, Map, Play } from 'lucide-react';
import { NODE_TYPES } from '@/data/constants';

export type Tool = {
  icon: React.FC<{ className?: string }>;
  label: string;
  action: NODE_TYPES;
};

const tools: Tool[] = [
  { icon: Play, label: 'Without Choice', action: NODE_TYPES.WITHOUT },
  { icon: Clock, label: 'Timed Node', action: NODE_TYPES.TIMED },
  { icon: Timer, label: 'Untimed Node', action: NODE_TYPES.UNTIMED },
  { icon: Map, label: 'Explorative Node', action: NODE_TYPES.EXPLORATIVE },
];

export default tools;

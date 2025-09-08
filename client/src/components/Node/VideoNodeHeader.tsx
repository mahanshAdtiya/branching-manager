import { Film, ChevronDown, ChevronUp } from 'lucide-react';
import { type VideoNode as VideoNodeType } from '@/types/type';

interface Props {
  video: VideoNodeType;
  isExpanded: boolean;
}

const VideoNodeHeader: React.FC<Props> = ({ video, isExpanded }) => (
  <div className="flex items-center justify-between mb-2">
    <div className="flex items-center gap-2">
      <Film className="w-5 h-5 text-blue-500" />
      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{video.videoId}</h3>
    </div>
    {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
  </div>
);

export default VideoNodeHeader;

import { Clock, Link2, Video, Timer } from 'lucide-react';
import { NODE_TYPES } from '@/data/constants';
import { type VideoNode } from '@/types/type';

const VideoNodeMetadata: React.FC<{ video: VideoNode }> = ({ video }) => {
  const renderMetadata = () => {
    switch (video.type) {
      case NODE_TYPES.WITHOUT:
        return null;

      case NODE_TYPES.TIMED:
        return (
          <>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{Number(video.choices_appear_at) / 1000}s</span>
            </div>
            <div className="flex items-center gap-1">
              <Timer className="w-4 h-4" />
              <span>{Number(video.choice_timer_duration)}s</span>
            </div>
            {video.choices.length > 0 && (
              <div className="flex items-center gap-1">
                <Link2 className="w-4 h-4" />
                <span>{video.choices.length}</span>
              </div>
            )}
          </>
        );

      case NODE_TYPES.UNTIMED:
        return (
          <>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{Number(video.choices_appear_at) / 1000}s</span>
            </div>
            {video.choices.length > 0 && (
              <div className="flex items-center gap-1">
                <Link2 className="w-4 h-4" />
                <span>{video.choices.length}</span>
              </div>
            )}
          </>
        );

      case NODE_TYPES.EXPLORATIVE:
        return (
          <>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{Number(video.choices_appear_at) / 1000}s</span>
            </div>
            {video.choices.length > 0 && (
              <div className="flex items-center gap-1">
                <Link2 className="w-4 h-4" />
                <span>{video.choices.length}</span>
              </div>
            )}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
      <div className="flex items-center gap-1">
        <Video className="w-4 h-4" />
        <span>{video.type}</span>
      </div>
      {renderMetadata()}
    </div>
  );
};

export default VideoNodeMetadata;

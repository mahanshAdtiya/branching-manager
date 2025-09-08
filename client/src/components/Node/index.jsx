import { memo, useState } from 'react';
import { Handle, Position, useConnection } from '@xyflow/react';

import { cn } from "@/lib/utils";

import VideoNodeHeader from './VideoNodeHeader';
import VideoNodeMetadata from './VideoNodeMetadata';
import VideoPlayer from './VideoPlayer';
import VideoNodeDetails from './VideoNodeDetails';

const VideoNode = ({ id, data }) => {
  const connection = useConnection();
  const isTarget = connection.inProgress && connection.fromNode?.id !== id;

  const [isExpanded, setIsExpanded] = useState(false);

  const video = data;
  return (
    <div
      className={cn(
        "bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700 relative",
        "transition-all duration-200 hover:shadow-xl",
        isExpanded ? "w-110" : "w-80"
      )}
    >
      {!connection.inProgress && (
        <Handle
          position={Position.Right}
          type="source"
          className="connection-handler opacity-0"
        />
      )}

      {(!connection.inProgress || isTarget) && (
        <Handle
          position={Position.Left}
          type="target"
          isConnectableStart={false}
          className="connection-handler opacity-0"

        />
      )}

      <div
        onClick={() => setIsExpanded((prev) => !prev)}
        className="m-4"
      >
        <VideoNodeHeader video={video} isExpanded={isExpanded} />
        <VideoNodeMetadata video={video} />
      </div>
      <VideoPlayer video={video} />
      <VideoNodeDetails video={video} isExpanded={isExpanded} />
    </div>
  );
};

export default memo(VideoNode);

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { cn } from "@/lib/utils";

import { type VideoNode as VideoNodeType } from '@/types/type';

const VideoPlayer: React.FC<{ video: VideoNodeType }> = ({ video }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLIFrameElement>(null);

  const getVideoId = (link: string) => link.match(/\/([a-f0-9]+)(?:\/|$|\?|$)/)?.[1] ?? null;

  const embedUrl = video.video_link
    ? `https://iframe.videodelivery.net/${getVideoId(video.video_link)}?autoplay=false&preload=none&controls=true&muted=false`
    : null;

  const thumbnailUrl = video.video_link
    ? `https://videodelivery.net/${getVideoId(video.video_link)}/thumbnails/thumbnail.jpg`
    : null;

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    const action = isPlaying ? 'pause' : 'play';
    try {
      videoRef.current.contentWindow?.postMessage(
        JSON.stringify({ event: 'method', method: action }),
        '*'
      );
      setIsPlaying(!isPlaying);
    } catch (err) {
      console.error(err);
      setError('Playback error');
    }
  };

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      try {
        const msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (msg.event === 'play') setIsPlaying(true);
        if (msg.event === 'pause') setIsPlaying(false);
        if (msg.event === 'error') setError(msg.message || 'Unknown error');
      } catch {}
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="px-4 pb-4">
      <div
        className={cn("relative rounded-lg overflow-hidden bg-black aspect-video group", { 'border border-red-500': !!error })}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {showVideo && embedUrl ? (
          <iframe
            ref={videoRef}
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            frameBorder="0"
            onLoad={() => setError(null)}
            style={{ borderRadius: '0.5rem' }}
          />
        ) : (
          <div
            className="w-full h-full bg-cover bg-center flex items-center justify-center cursor-pointer"
            style={thumbnailUrl ? { backgroundImage: `url(${thumbnailUrl})` } : {}}
            onClick={() => setShowVideo(true)}
          >
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20" />
            <div className="relative bg-white/80 dark:bg-gray-900/80 rounded-full p-3 group-hover:scale-110 transition-transform">
              <Play className="w-8 h-8 text-gray-900 dark:text-gray-100 ml-1" />
            </div>
          </div>
        )}

        {isPlaying && isHovered && (
          <div className="absolute inset-0 flex items-center justify-center" onClick={handlePlayPause}>
            <div className="bg-black/50 rounded-full p-3">
              <Pause className="w-8 h-8 text-white" />
            </div>
          </div>
        )}

        {error && (
          <div className="absolute bottom-2 left-0 right-0 flex justify-center">
            <div className="bg-red-900/80 text-white text-xs px-3 py-1 rounded-full">
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlayer;

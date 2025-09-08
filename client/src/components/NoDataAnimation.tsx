import { Player } from '@lottiefiles/react-lottie-player';

interface NoDataAnimationProps {
  title: string;
  subtitle?: string;
  animationData: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function NoDataAnimation({
  title,
  subtitle,
  animationData,
  actionLabel,
  onAction,
}: NoDataAnimationProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8">
      <Player
        autoplay
        loop
        src={animationData}
        style={{ height: '200px', width: '200px' }}
      />
      <h2 className="text-xl font-semibold mt-4 text-gray-700 dark:text-gray-300">{title}</h2>
      {subtitle && <p className="text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
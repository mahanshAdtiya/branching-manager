import React from 'react';
import {
  getStraightPath,
  type ConnectionLineComponentProps,
} from '@xyflow/react';

const CustomConnectionLine: React.FC<ConnectionLineComponentProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  connectionLineStyle,
}) => {
  const [edgePath] = getStraightPath({
    sourceX: fromX,
    sourceY: fromY,
    targetX: toX,
    targetY: toY,
  });

  return (
    <g>
      {/* Animated connection line */}
      <path
        style={{
          ...connectionLineStyle,
          stroke: connectionLineStyle?.stroke || 'black',
          strokeWidth: connectionLineStyle?.strokeWidth || 2,
          strokeDasharray: '6',
          animation: 'dash 1s linear infinite',
        }}
        fill="none"
        d={edgePath}
      />
    </g>
  );
};

export default CustomConnectionLine;

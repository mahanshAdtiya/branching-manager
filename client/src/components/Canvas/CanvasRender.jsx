import { useCallback, useEffect, useRef, useMemo, useState} from 'react';
import {
  Controls,
  Background,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
  useReactFlow,
  Panel,
} from '@xyflow/react';

import { Profile, ThemeToggle } from '@/components';
import '@xyflow/react/dist/style.css';
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

import VideoNode from '../Node';
import EdgeType from './Edge';
import CustomConnectionLine from './CustomConnectionLine';
import { useNodeStore } from '../../store/useNodeStore';
import { useTimelineStore } from '../../store/useTimelineStore';
import { useChapterStore } from '../../store/useChapterStore';
import { getBFSLayout } from '../../hooks/useBFSLayout';  
import { toast } from 'sonner';
import { DEFAULT_NODES } from '@/data/constants';
import ToolBar from '../Toolbar/index';
import { DnDProvider, useDnD } from '../Toolbar/DnDContext';
import { hasChoices, hasDefaultChoice } from '@/utils/nodeHelper';

const connectionLineStyle = { stroke: '#999' };

const nodeTypes = { custom: VideoNode };
const edgeTypes = { floating: EdgeType };

const defaultEdgeOptions = {
  type: 'floating',
  animated: true,
  style: { stroke: '#9CA3AF', strokeDasharray: '5 5' },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#999' },
};

const getUniqueId = (existingIds) => {
  let id;
  do {
    id = `dndnode_${crypto.randomUUID()}`;
  } while (existingIds.has(id));
  return id;
};

const InnerCanvas = () => {
  const resolvedTheme = useResolvedTheme();
  const isDark = resolvedTheme === "dark";
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();
  const [type] = useDnD();

  const { selectedChapter } = useChapterStore();
  const updateNode = useNodeStore((state) => state.updateNode);
  const { nodes: timelineNodes } = useNodeStore();
  const { timeline, rfInstance, setRfInstance, updateTimeline } = useTimelineStore();

  const { nodes: initialNodes = [], edges: initialEdges = [] } = useMemo(() => {
    if (timeline?.graph?.nodes && timeline.graph.nodes.length > 0) {
      return { nodes: timeline.graph.nodes, edges: timeline.graph.edges ?? [] };
    }
  
    if (Object.keys(timelineNodes).length > 0) {
      return getBFSLayout(timelineNodes); 
    }
  
    // Both empty, fallback to empty arrays
    return { nodes: [], edges: [] };
  }, [timeline?.graph, timelineNodes]);
  
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!hydrated && Object.keys(timelineNodes).length > 0 && !rfInstance?.toObject) {
      const layout = getBFSLayout(timelineNodes);
      setNodes(layout.nodes);
      setEdges(layout.edges);
      setHydrated(true);
    }
  }, [timelineNodes, rfInstance, hydrated, setNodes, setEdges]);

  useEffect(() => {
    const isMacLike = () => {
      if ("userAgentData" in navigator && navigator.userAgentData?.platform) {
        return navigator.userAgentData.platform.toLowerCase().includes("mac");
      }
      return navigator.userAgent.toLowerCase().includes("mac");
    };

    const handleKeyDown = async (event) => {
      const isMac = isMacLike();
      const isSaveShortcut =
        (isMac && event.metaKey && event.key === "s") ||
        (!isMac && event.ctrlKey && event.key === "s");
    
      if (isSaveShortcut) {
        event.preventDefault();
    
        try {
          const latestNodes = useNodeStore.getState().nodes;
          const snapshot = rfInstance?.toObject?.(); // now always real instance
    
          await updateTimeline(selectedChapter.timeline_id, latestNodes, snapshot);
    
          if (snapshot) {
            setNodes(snapshot.nodes);
            setEdges(snapshot.edges ?? []);
          }
    
          toast.success("Scene saved to Redis");
        } catch (err) {
          toast.error("Failed to save scene to Redis");
          console.error(err);
        }
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [rfInstance, selectedChapter, updateTimeline, setRfInstance, setNodes, setEdges]);

  const handleNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);
      const { deleteNode } = useNodeStore.getState();

      changes.forEach((change) => {
        if (change.type === "remove" && change.id) {
          setTimeout(() => deleteNode(change.id), 0);
        }
      });
    },
    [onNodesChange]
  );

  const onConnect = useCallback(
    (params) => {
      if (!params.source || !params.target || params.source === params.target) return;
      const source = params.source;
      const target = params.target;

      const reverseEdgeExists =
        timelineNodes[source]?.choices?.some((choice) => choice.targetId === target) ?? false;
      const curved = reverseEdgeExists ? "right" : "left";

      const edgeId = `${source}-to-${target}`;

      setEdges((eds) =>
        addEdge(
          {
            ...params,
            id: edgeId,
            source,
            target,
            label: "Default Text",
            type: "floating",
            animated: true,
            data: { showButton: true, curved, edgeType: "choice" },
            style: { stroke: "#3B82F6", strokeDasharray: "5 5" },
            markerEnd: { type: MarkerType.ArrowClosed, color: "#3B82F6" },
          },
          eds
        )
      );

      const sourceNode = timelineNodes[source];
      const targetNode = timelineNodes[target];
      if (!sourceNode || !targetNode) return;

      if (hasChoices(sourceNode)) {
        const alreadyExists = sourceNode.choices?.some((c) => c.targetId === target);
        if (!alreadyExists) {
          updateNode(source, {
            choices: [
              ...(sourceNode.choices ?? []),
              { text: "Default Text", targetId: target, targetNodeText: targetNode.videoId },
            ],
          });
        }
      } else if (hasDefaultChoice(sourceNode)) {
        updateNode(source, {
          defaultChoice: { targetId: target, targetNodeText: targetNode.videoId },
        });
      }

      const incomingNodes = new Set(targetNode.incoming_nodes ?? []);
      incomingNodes.add(source);
      updateNode(target, { incoming_nodes: Array.from(incomingNodes) });

      toast.info(`Edge created from "${sourceNode.videoId}" to "${targetNode.videoId}"`);
    },
    [setEdges, updateNode, timelineNodes]
  );

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      if (!type) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const existingIds = new Set(Object.keys(useNodeStore.getState().nodes));
      const newVideoId = getUniqueId(existingIds);

      const newNodeData = { id: newVideoId, ...DEFAULT_NODES[type] };
      const newNode = { id: newVideoId, type: "custom", position, data: newNodeData };

      setNodes((nds = []) => [...nds, newNode]);
      useNodeStore.getState().addNode(newNodeData);
    },
    [screenToFlowPosition, type, setNodes]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onEdgesDelete = useCallback(
    (deletedEdges) => {
      deletedEdges.forEach(({ source, target }) => {
        if (!source || !target) return;

        const sourceNode = timelineNodes[source];
        const targetNode = timelineNodes[target];
        if (!sourceNode) return;

        const updatedChoices = (sourceNode.choices ?? []).filter((c) => c.targetId !== target);
        const isDefaultEdge = sourceNode.defaultChoice?.targetId === target;

        updateNode(source, {
          ...sourceNode,
          choices: updatedChoices,
          ...(isDefaultEdge ? { defaultChoice: undefined } : { defaultChoice: sourceNode.defaultChoice }),
        });

        toast.info(
          `🗑️ Deleted edge from "${sourceNode.videoId}" to "${targetNode?.videoId ?? "unknown"}"`
        );
      });
    },
    [timelineNodes, updateNode]
  );

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 w-full h-full" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onEdgesDelete={onEdgesDelete}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          connectionLineComponent={CustomConnectionLine}
          connectionLineStyle={connectionLineStyle}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onInit={setRfInstance}
        >
          <Background
            bgColor={isDark ? "#141827" : "#e0e0e0"}
            color={isDark ? "#e5e7eb" : "#e0e0e0"}
            gap={21}
            size={1}
          />
          <MiniMap
            pannable
            zoomable
            className="border-2 border-gray-200 dark:border-gray-700 rounded-lg shadow-lg"
            style={{ backgroundColor: "#111827" }}
            nodeColor="#3b82f6"
            nodeStrokeColor="#1e40af"
            nodeStrokeWidth={2}
          />
          <Controls
            className="rounded-lg shadow-lg"
            showInteractive={false}
            style={{ backgroundColor: "#2d2d2d", color: "#1a1a1a" }}
          />
          <Panel className="flex justify-between items-center" position="top-right">
            <div className="px-5 py-4 items-center">
              <ThemeToggle />
            </div>
            <div className="px-5 py-4 items-center">
              <Profile />
            </div>
          </Panel>
        </ReactFlow>
      </div>
      <ToolBar />
    </div>
  );
};


const CanvasRender = () => (
  <ReactFlowProvider>
    <DnDProvider>
      <InnerCanvas />
    </DnDProvider>
  </ReactFlowProvider>
);

export default CanvasRender;
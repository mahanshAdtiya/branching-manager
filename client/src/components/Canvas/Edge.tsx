import React, { useEffect, useState } from 'react';
import {
  BaseEdge,
  type EdgeProps,
  getBezierPath,
  useInternalNode,
  EdgeLabelRenderer,
} from '@xyflow/react';
import { getEdgeParams } from '@/utils';
import {hasChoices, hasDefaultChoice} from '@/utils/nodeHelper'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { AffinityChanges, Choice } from '@/types/type';
import { Star } from 'lucide-react';
import AnimatedToggle from '../AnimatedToggle';
import { useNodeStore } from '@/store/useNodeStore';
import { useStoriesStore } from "@/store/useStoryStore"; 
import { Label } from '../ui/label';
import { SelectInput } from '..';

import { Info } from "lucide-react"; // for tooltip icon
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"; // assume you have a tooltip component

const EdgeType: React.FC<EdgeProps> = ({
  id,
  source,
  target,
  label,
  data,
}) => {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);
  const showButton = data?.showButton;

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [transitionImg, setTransitionImg] = useState('');

  const {updateNode} = useNodeStore();
  const state = useNodeStore.getState();

  const sourceNodeData = state.nodes[source];

  const choice = hasChoices(sourceNodeData!)
    ? sourceNodeData.choices.find((c) => c.targetId === target)
    : undefined;


  let isDefaultEdge = false;
  let isChoiceEdge = false;

  if (sourceNodeData) {
    if (hasDefaultChoice(sourceNodeData) && sourceNodeData.defaultChoice?.targetId === target) {
      isDefaultEdge = true;
    }

    if (hasChoices(sourceNodeData) && sourceNodeData.choices.some(choice => choice.targetId === target)) {
      isChoiceEdge = true;
    }
  }


  useEffect(() => {
    if (sourceNodeData) {
      if (isChoiceEdge && hasChoices(sourceNodeData)) {
        const choice = sourceNodeData.choices.find((c) => c.targetId === target);
        setInputValue(choice?.text || '');
        setTransitionImg(choice?.transition_img || '');
        setAffinityChanges({
          node: sourceNodeData.videoId,
          interests: choice?.affinity_changes?.interests || {},
        });
      } 
      else if (isDefaultEdge && hasDefaultChoice(sourceNodeData)) {
        setInputValue('Default');
        setTransitionImg(sourceNodeData.defaultChoice.transition_img || '');
        setAffinityChanges({
          node: sourceNodeData.videoId,
          interests: sourceNodeData.defaultChoice.affinity_changes?.interests || {},
        });
      } 
      else {
        setInputValue('');
        setTransitionImg('');
        setAffinityChanges({
          node: sourceNodeData.videoId,
          interests: {},
        });
      }
    }
  }, [sourceNodeData, target, isChoiceEdge, isDefaultEdge]);
  


  if (!sourceNode || !targetNode) return null;

  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(sourceNode, targetNode);

  const curvatureOffset = 30;
  const offsetY = data?.curved === 'left' ? -curvatureOffset : data?.curved === 'right' ? curvatureOffset : 0;

  const [path, labelX, labelY] = getBezierPath({
    sourceX: sx,
    sourceY: sy + offsetY,
    targetX: tx,
    targetY: ty + offsetY,
    sourcePosition: sourcePos,
    targetPosition: targetPos,
  });

  const handleLabelUpdate = (sourceId: string, targetId: string) => {
    const sourceNode = state.nodes[sourceId];
    const targetNode = state.nodes[targetId];
    if (!sourceNode) return;
  
    if (isChoiceEdge && hasChoices(sourceNode)) {
      const updatedChoices = sourceNode.choices.map((choice) =>
        choice.targetId === targetId
          ? {
              ...choice,
              text: inputValue,
              transition_img: transitionImg,
              affinity_changes: {
                node: sourceNode.videoId,
                interests: affinityChanges,
              },
            }
          : choice
      );
      updateNode(sourceId, { choices: updatedChoices });
    } 
    else if (isDefaultEdge && hasDefaultChoice(sourceNode)) {
      const existingDefault = sourceNode.defaultChoice;
      if (!existingDefault?.targetId) return;
      updateNode(sourceId, {
        defaultChoice: {
          targetId: existingDefault.targetId,
          targetNodeText: existingDefault.targetNodeText || '',
          transition_img: transitionImg,
          affinity_changes: {
            node: sourceNode.videoId,
            interests: affinityChanges,
          },
        },
      });
    }
  
    setPopoverOpen(false);
    toast.success(`Text & affinities updated for edge from ${sourceNode.videoId} → ${targetNode?.videoId}`);
  };
  

  const handleMakeDefault = (sourceId: string, targetId: string) => {
    const sourceNode = state.nodes[sourceId];
    const targetNode = state.nodes[targetId];
    if (!sourceNode || !hasChoices(sourceNode) || !hasDefaultChoice(sourceNode)) return;

    const matchedChoice = sourceNode.choices.find((choice) => choice.targetId === targetId);
    const filteredChoices = sourceNode.choices.filter((choice) => choice.targetId !== targetId);

    updateNode(sourceId, {
      choices: filteredChoices,
      defaultChoice: {
        targetId,
        targetNodeText: matchedChoice?.targetNodeText || '',
        transition_img: transitionImg || matchedChoice?.transition_img || '',
      },
    });

    setPopoverOpen(false);
    toast.success(`Edge from ${sourceNode.videoId} to ${targetNode?.videoId} is now default.`);
  };

  const handleConvertToNormal = (sourceId: string, targetId: string) => {
    const sourceNode = state.nodes[sourceId];
    const targetNode = state.nodes[targetId];

    if (!sourceNode || !hasDefaultChoice(sourceNode)) return;

    if (!hasChoices(sourceNode)) return;

    const defaultChoice = sourceNode.defaultChoice;
    if (!defaultChoice || defaultChoice.targetId !== targetId) return;

    const newChoice: Choice = {
      targetId,
      text: inputValue || 'New Choice',
      transition_img: transitionImg || defaultChoice.transition_img || '',
      targetNodeText: defaultChoice.targetNodeText || '',
      premium_choice: false,
      affinity_changes: { node: sourceNode.videoId, interests: {} },
    };

    updateNode(sourceId, {
      defaultChoice: undefined,
      choices: [...sourceNode.choices, newChoice],
    });

    setPopoverOpen(false);
    toast.success(`Edge from ${sourceNode.videoId} to ${targetNode?.videoId} converted to normal.`);
  };

  const handleTogglePremium = (sourceId: string, targetId: string) => {
    const sourceNode = state.nodes[sourceId];
    const targetNode = state.nodes[targetId];
    if (!sourceNode || !hasChoices(sourceNode)) return;

    const updatedChoices = sourceNode.choices.map((choice) =>
      choice.targetId === targetId
        ? { ...choice, premium_choice: !choice.premium_choice } // toggle premium
        : choice
    );

    updateNode(sourceId, { choices: updatedChoices });

    const updatedChoice = updatedChoices.find((c) => c.targetId === targetId);
    const isNowPremium = updatedChoice?.premium_choice;

    setPopoverOpen(false);
    toast.success(
      `Edge from ${sourceNode.videoId} to ${targetNode?.videoId} ${
        isNowPremium ? 'marked as premium.' : 'is no longer premium.'
      }`
    );
  };


  const animatedEdgeStyle: React.CSSProperties = {
    strokeDasharray: '8 4',
    strokeDashoffset: 0,
    animation: 'dash 0.5s linear infinite',
    stroke: isDefaultEdge ? '#10b981' : '#6366F1',
    strokeWidth: 2,
  };

  const { selectedStory } = useStoriesStore();
  const loveInterests = selectedStory?.love_interests || [];
  const [affinityChanges, setAffinityChanges] = useState<AffinityChanges>({
    node: sourceNodeData?.videoId || "",
    interests: {},
  });
  
  

  useEffect(() => {
    if (choice?.affinity_changes) {
      setAffinityChanges({
        node: choice.affinity_changes.node,
        interests: choice.affinity_changes.interests || {},
      });
    } else {
      setAffinityChanges({ node: sourceNodeData?.videoId || "", interests: {} });
    }
  }, [choice, sourceNodeData?.videoId]);
  

  return (
    <>
      {/* Marker definition */}
      <svg style={{ height: 0, width: 0 }}>
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="10"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#6366F1" />
          </marker>
        </defs>
      </svg>

      {/* Main edge with arrow */}
      <BaseEdge
        id={id}
        path={path}
        markerEnd="url(#arrow)"
        style={animatedEdgeStyle}
      />

      {/* Label UI */}
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan"
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'all',
            zIndex: 10,
          }}
        >
          {showButton ? (
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="bg-indigo-600 text-white text-xs px-3 py-1 rounded-md font-medium hover:bg-indigo-700 transition whitespace-nowrap"
                >
                  {inputValue?.trim() || 'Edit'}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[500px] max-w-lg space-y-4"> {/* wider popover */}
                <div className="text-sm font-medium">Edit Choice</div>
                <div className="space-y-2">
                <div className="space-y-2">
                  <Label className="block text-sm font-medium">Affinity Changes</Label>

                  {loveInterests.length > 0 && affinityChanges.interests
                    ? Object.entries(affinityChanges.interests).map(([interestId, entry]) => {
                        const currentInterest = loveInterests.find(
                          (li) => String(li.love_interest_id) === interestId
                        );

                        const valueColor =
                          entry.value > 0 ? "text-green-600" :
                          entry.value < 0 ? "text-red-600" : "text-gray-600";

                        return (
                          <div key={interestId} className="flex items-center gap-2">
                            {/* Interest name */}
                            <span className="text-sm w-36 truncate">{currentInterest?.name || "Unknown"}</span>

                            {/* Value input with Δ label */}
                            <div className="flex items-center gap-1">
                              <span className={`font-medium ${valueColor}`}>Δ</span>
                              <Input
                                type="number"
                                value={entry.value}
                                onChange={(e) =>
                                  setAffinityChanges({
                                    ...affinityChanges,
                                    interests: {
                                      ...affinityChanges.interests,
                                      [interestId]: { ...entry, value: Number(e.target.value) },
                                    },
                                  })
                                }
                                className="w-20"
                                placeholder="Δ"
                              />
                            </div>

                            {/* Timestamp input with ms label */}
                            <div className="flex items-center gap-1">
                              <span className="font-medium text-gray-500">ms</span>
                              <Input
                                type="number"
                                value={entry.timestamp}
                                onChange={(e) =>
                                  setAffinityChanges({
                                    ...affinityChanges,
                                    interests: {
                                      ...affinityChanges.interests,
                                      [interestId]: { ...entry, timestamp: Number(e.target.value) },
                                    },
                                  })
                                }
                                className="w-28"
                                placeholder="ms"
                              />
                            </div>

                            {/* Info tooltip */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-gray-500 cursor-pointer" />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">
                                Value = affinity change delta.<br />
                                Timestamp = milliseconds from start of video when this change occurs.
                              </TooltipContent>
                            </Tooltip>

                            {/* Remove button */}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const updated = { ...affinityChanges.interests };
                                delete updated[interestId];
                                setAffinityChanges({ ...affinityChanges, interests: updated });
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        );
                      })
                    : (
                      <p className="text-sm text-gray-500">
                        No love interests defined in this story.
                      </p>
                  )}

                  <div className="flex items-center gap-2">
                  <SelectInput
                    label="Select Interest"
                    data={loveInterests}
                    labelKey="name"
                    valueKey="love_interest_id"
                    value={""}
                    onChange={(selectedId) =>
                      setAffinityChanges({
                        ...affinityChanges,
                        interests: {
                          ...affinityChanges.interests,
                          [selectedId]: { value: 0, timestamp: 0 },
                        },
                      })
                    }
                    placeholder="Pick a love interest"
                    className="w-40"
                  />
                </div>
                  </div>
                {!isDefaultEdge && (
                  <div>
                    <label className="block text-sm mb-1 font-medium">Label text</label>
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Label text"
                    />
                  </div>
                )}


                  <div>
                    <label className="block text-sm mb-1 font-medium">Transition image URL</label>
                    <Input
                      value={transitionImg}
                      onChange={(e) => setTransitionImg(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setPopoverOpen(false)} size="sm">Cancel</Button>
                    <Button size="sm" onClick={() => handleLabelUpdate(source, target)}>Save</Button>
                  </div>

                  {isChoiceEdge && (
                   <>
                     <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => handleMakeDefault(source, target)}
                    >
                      Make Default Choice
                    </Button>
                      <AnimatedToggle
                        isOn={!!choice?.premium_choice}
                        onToggle={() => handleTogglePremium(source, target)}
                        tooltipOn="Remove Premium Choice"
                        tooltipOff="Make Premium Choice"
                        iconOn={<Star className="h-5 w-5 fill-yellow-400" />}
                        iconOff={<Star className="h-5 w-5" />}
                      />
                   </>
                  )}

                  {isDefaultEdge && (
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => handleConvertToNormal(source, target)}
                    >
                      Convert to Normal Choice
                    </Button>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          ) : (
            <div
              style={{
                backgroundColor: '#6366F1',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              {label || 'text'}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default EdgeType;

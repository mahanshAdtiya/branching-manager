import * as Accordion from '@radix-ui/react-accordion';
import { type VideoNode as VideoNodeType } from '@/types/type';

import React, { useEffect, useRef } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '@xyflow/react';

import { toast } from 'sonner';

import { NODE_TYPES } from '@/data/constants';
import { useNodeStore } from '@/store/useNodeStore';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

import { canBeStartNode, canBeEndNode } from "@/utils/nodeHelper";

// ---------------- Schemas ----------------
export const AffinityChangeEntrySchema = z.object({
  value: z.number(),
  timestamp: z.number(),
});

export const AffinityChangesSchema = z.object({
  node: z.string().optional(),
  interests: z.record(AffinityChangeEntrySchema).optional(),
});

const choiceSchema = z.object({
  text: z.string().optional(),
  targetId: z.string().optional(),
  targetNodeText: z.string().optional(),
  transition_img: z.string().optional().or(z.literal('')),
  type: z.string().optional(),
  key_info: z.string().optional(),
  premium_choice: z.boolean().optional(),
  affinity_changes: AffinityChangesSchema,
  position: z
    .object({
      x_percent: z.string(),
      y_percent: z.string(),
    })
    .optional(),
});

const defaultChoiceSchema = z.object({
  targetId: z.string(),
  targetNodeText: z.string(),
  transition_img: z.string().optional().or(z.literal('')),
  affinity_changes: AffinityChangesSchema,
});

const loopSchema = z.object({
  start: z.string(),
  end: z.string(),
});

const baseNodeSchema = z.object({
  type: z.nativeEnum(NODE_TYPES),
  videoId: z.string(),
  video_link: z.string().optional().or(z.literal('')),
  hls_manifest_url: z.string().optional(),
  dash_manifest_url: z.string().optional(),
  transition_img: z.string().optional().or(z.literal('')),
});

export const withoutChoiceNodeSchema = baseNodeSchema.extend({
  type: z.literal(NODE_TYPES.WITHOUT),
  defaultChoice: defaultChoiceSchema,
});

export const timedChoiceNodeSchema = baseNodeSchema.extend({
  type: z.literal(NODE_TYPES.TIMED),
  choices_appear_at: z.string(),
  choice_timer_duration: z.string(),
  choices: z.array(choiceSchema),
  defaultChoice: defaultChoiceSchema,
});

export const untimedChoiceNodeSchema = baseNodeSchema.extend({
  type: z.literal(NODE_TYPES.UNTIMED),
  choices_appear_at: z.string(),
  choices: z.array(choiceSchema),
  loop: loopSchema,
});

export const explorativeChoiceNodeSchema = baseNodeSchema.extend({
  type: z.literal(NODE_TYPES.EXPLORATIVE),
  choices_appear_at: z.string(),
  loop: loopSchema,
  choices: z.array(choiceSchema),
  key_info: z.string(),
});

export const nodeSchema = z.discriminatedUnion('type', [
  withoutChoiceNodeSchema,
  timedChoiceNodeSchema,
  untimedChoiceNodeSchema,
  explorativeChoiceNodeSchema,
]);

type NodeForm = z.infer<typeof nodeSchema>;

// ---------------- FormField ----------------
function FormField<T extends FieldValues>({
  label,
  name,
  type = 'text',
  register,
  value,
  editable,
  tooltip,
}: {
  label: string;
  name: Path<T>;
  type?: string;
  register: UseFormRegister<T>;
  value: any;
  editable: boolean;
  tooltip?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label className="text-indigo-500 font-bold">{label}</Label>
        {tooltip && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="w-4 h-4 text-gray-500 hover:text-indigo-500 cursor-pointer" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm max-w-xs">{tooltip}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {editable ? (
        <Input className="mb-5" type={type} {...register(name)} />
      ) : (
        <div
          className="mb-5 border rounded px-3 py-2 bg-gray-50 dark:bg-gray-800 overflow-hidden text-ellipsis whitespace-nowrap"
          title={value}
        >
          {value || '-'}
        </div>
      )}
    </div>
  );
}

// ---------------- VideoNodeDetails ----------------
const VideoNodeDetails: React.FC<{ video: VideoNodeType; isExpanded: boolean }> = ({ video, isExpanded }) => {
  const { register, control, reset, watch, getValues } = useForm<NodeForm>({
    resolver: zodResolver(nodeSchema),
    defaultValues: video,
  });
  const hasUnsavedChanges = React.useRef(false);

  const { fields } = useFieldArray({
    control,
    name: 'choices',
  });

  const selectedNodeId = useStore((state) =>
    state.nodes.find((n) => n.selected)?.id
  );
  const prevNodeId = useRef<string | null | undefined>(undefined);

  const { updateNodeData } = useReactFlow();
  const { updateNode } = useNodeStore.getState();
  const {nodes} = useNodeStore.getState();

  useEffect(() => {
    reset(video);
  }, [video, reset]);

  useEffect(() => {
    if (
      prevNodeId.current &&
      selectedNodeId &&
      selectedNodeId !== prevNodeId.current &&
      hasUnsavedChanges.current
    ) {
      toast.warning(
        'You have unsaved changes on the previous node. Use CMD/CTRL+s to save those changes'
      );
      hasUnsavedChanges.current = false;
    }

    prevNodeId.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (!video?.id) return;

      const shouldSync = [
        'type',
        'videoId',
        'video_link',
        'hls_manifest_url',
        'dash_manifest_url',
        'transition_img',
        'choices_appear_at',
        'loop',
      ].some((field) => name?.startsWith(field));

      if (!shouldSync) return;
      hasUnsavedChanges.current = true;

      const data = getValues();

      const normalizedData: Partial<VideoNodeType> = {
        type: data.type,
        videoId: data.videoId,
        video_link: data.video_link,
        hls_manifest_url: data.hls_manifest_url,
        dash_manifest_url: data.dash_manifest_url,
        transition_img: data.transition_img,
      };

      if (
        (data.type === NODE_TYPES.EXPLORATIVE || data.type === NODE_TYPES.UNTIMED) &&
        data.loop?.start &&
        data.loop?.end
      ) {
        normalizedData.loop = { start: data.loop.start, end: data.loop.end };
      }

      if (data.type !== NODE_TYPES.WITHOUT && data.choices) {
        normalizedData.choices = data.choices.map((choice) => ({
          ...choice,
          premium_choice: choice.premium_choice ?? false,
        }));
      }

      if ((data.type === NODE_TYPES.TIMED || data.type === NODE_TYPES.WITHOUT) && data.defaultChoice) {
        normalizedData.defaultChoice = {
          targetId: data.defaultChoice.targetId,
          targetNodeText: data.defaultChoice.targetNodeText,
          transition_img: data.defaultChoice.transition_img,
        };
      }

      if (data.type === NODE_TYPES.TIMED) {
        normalizedData.choices_appear_at = data.choices_appear_at;
        normalizedData.choice_timer_duration = data.choice_timer_duration;
      }
      if (data.type === NODE_TYPES.UNTIMED || data.type === NODE_TYPES.EXPLORATIVE) {
        normalizedData.choices_appear_at = data.choices_appear_at;
      }
      if (data.type === NODE_TYPES.EXPLORATIVE) {
        normalizedData.key_info = data.key_info;
      }

      updateNode(video.id, normalizedData);
      updateNodeData(video.id, (prev) => ({
        ...prev,
        ...normalizedData,
      }));
    });

    return () => subscription.unsubscribe();
  }, [video.id]);

  return (
    <Accordion.Root type="single" value={isExpanded ? 'item-1' : ''} className="w-full">
      <Accordion.Item value="item-1">
        <Accordion.Content className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-6">
          <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1">
            {/* Start/End Node Toggles */}
            <div className="flex gap-4 mb-4">
              <Button
                variant={video.isStart ? 'default' : 'outline'}
                onClick={() => {
                  const allNodes = useNodeStore.getState().nodes;
                  if (!canBeStartNode(video.id, allNodes)) {
                    toast.error('A start node already exists. Unset it before choosing another.');
                    return;
                  }
                  updateNode(video.id, { isStart: !video.isStart });
                  updateNodeData(video.id, (prev) => ({ ...prev, isStart: !video.isStart }));
                }}
              >
                {video.isStart ? 'Unset Start Node' : 'Set as Start Node'}
              </Button>

              <Button
                variant={video.isEnd ? 'default' : 'outline'}
                onClick={() => {
                  if (!canBeEndNode(video.id, nodes)) {
                    toast.error('This node cannot be an end node.');
                    return;
                  }
                  updateNode(video.id, { isEnd: !video.isEnd });
                  updateNodeData(video.id, (prev) => ({ ...prev, isEnd: !video.isEnd }));
                }}
              >
                {video.isEnd ? 'Unset End Node' : 'Set as End Node'}
              </Button>
            </div>

            {/* Shared fields */}
            <FormField
              label="Video ID"
              name="videoId"
              value={video.videoId}
              editable={true}
              register={register}
              tooltip="The unique identifier of the video asset."
            />
            <FormField
              label="Video Link"
              name="video_link"
              value={video.video_link}
              editable={true}
              register={register}
              tooltip="A direct link to the video resource (if available)."
            />
            <FormField
              label="HLS Manifest URL"
              name="hls_manifest_url"
              value={video.hls_manifest_url}
              editable={true}
              register={register}
              tooltip="URL pointing to the HLS manifest (.m3u8) for adaptive streaming."
            />
            <FormField
              label="DASH Manifest URL"
              name="dash_manifest_url"
              value={video.dash_manifest_url}
              editable={true}
              register={register}
              tooltip="URL pointing to the MPEG-DASH manifest (.mpd) for adaptive streaming."
            />

            {/* Node-type specific fields */}
            {video.type === NODE_TYPES.TIMED && (
              <>
                <FormField
                  label="Choices Appear At"
                  name="choices_appear_at"
                  value={video.choices_appear_at}
                  editable={true}
                  register={register}
                  tooltip="Time (in seconds) when choices are displayed to the viewer."
                />
                <FormField
                  label="Choice Timer Duration"
                  name="choice_timer_duration"
                  value={video.choice_timer_duration}
                  editable={true}
                  register={register}
                  tooltip="The countdown duration (in seconds) before the default choice is auto-selected."
                />
              </>
            )}

            {(video.type === NODE_TYPES.UNTIMED || video.type === NODE_TYPES.EXPLORATIVE) && (
              <>
                <FormField
                  label="Choices Appear At"
                  name="choices_appear_at"
                  value={video.choices_appear_at}
                  editable={true}
                  register={register}
                  tooltip="Time (in seconds) when the interactive choices become available."
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Loop Start"
                    name="loop.start"
                    value={video.loop?.start}
                    editable={true}
                    register={register}
                    tooltip="Start time (in seconds) of the looping section."
                  />
                  <FormField
                    label="Loop End"
                    name="loop.end"
                    value={video.loop?.end}
                    editable={true}
                    register={register}
                    tooltip="End time (in seconds) of the looping section."
                  />
                </div>
              </>
            )}

            {video.type === NODE_TYPES.EXPLORATIVE && (
              <FormField
                label="Key Info"
                name="key_info"
                value={video.key_info}
                editable={true}
                register={register}
                tooltip="Important information associated with this explorative choice node."
              />
            )}

            {(video.type === NODE_TYPES.TIMED || video.type === NODE_TYPES.WITHOUT) && (
              <FormField
                label="Default Target Node"
                name="defaultChoice.targetNodeText"
                value={video.defaultChoice?.targetNodeText}
                editable={false}
                register={register}
                tooltip="The fallback choice that will be used if no user interaction occurs."
              />
            )}

            {video.type !== NODE_TYPES.WITHOUT && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-indigo-500 font-bold">Choices</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <InfoIcon className="w-4 h-4 text-gray-500 hover:text-indigo-500 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-sm max-w-xs">
                          The available options presented to the user. Each choice leads to another node or outcome.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-3 gap-4 border rounded px-3 py-2 bg-gray-50 dark:bg-gray-800"
                  >
                    <span>{field.text || '-'}</span>
                    <span>{field.targetNodeText || '-'}</span>
                    <span>{field.transition_img || '-'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
};

export default VideoNodeDetails;

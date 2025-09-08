import { NODE_TYPES } from '@/data/constants';

export interface Loop {
  start: string;
  end: string;
}

export interface ChoicePosition {
  x_percent: string;
  y_percent: string;
}

export interface AffinityChangeEntry {
  value: number;      
  timestamp: number; 
}

export interface AffinityChanges {
  node: string;
  interests: Record<string, AffinityChangeEntry>;
}

export interface Choice {
  text?: string;
  targetId?: string;
  targetNodeText?: string;
  transition_img?: string;
  premium_choice: boolean;
  key_info?: string;
  position?: ChoicePosition;
  affinity_changes : AffinityChanges;
}

export interface DefaultChoice {
  targetId: string;
  targetNodeText: string;
  transition_img?: string;
  affinity_changes : AffinityChanges;

}

export interface BaseNode {
  id: string;
  videoId: string;
  video_link?: string;
  hls_manifest_url: string;
  dash_manifest_url: string;
  transition_img?: string;
  incoming_nodes: string[];
  isStart?: boolean;
  isEnd?: boolean;  
  [key: string]: unknown;
}

/** 1. Without Choice Node */
export interface WithoutChoiceNode extends BaseNode {
  type: NODE_TYPES.WITHOUT;
  defaultChoice: DefaultChoice;
}

/** 2. Timed Choices Node */
export interface TimedChoicesNode extends BaseNode {
  type: NODE_TYPES.TIMED;
  choices_appear_at: string;
  choice_timer_duration: string;
  choices: Choice[];
  defaultChoice: DefaultChoice;
}

/** 3. Untimed Choices Node */
export interface UntimedChoicesNode extends BaseNode {
  type: NODE_TYPES.UNTIMED;
  choices_appear_at: string;
  loop: Loop;
  choices: Choice[];
}

/** 4. Explorative Choices Node */
export interface ExplorativeChoicesNode extends BaseNode {
  type: NODE_TYPES.EXPLORATIVE;
  choices_appear_at: string;
  loop: Loop;
  choices: Choice[];
  key_info: string;
}

export type VideoNode =
  | WithoutChoiceNode
  | TimedChoicesNode
  | UntimedChoicesNode
  | ExplorativeChoicesNode;

  export interface Timeline {
    chapter_id: string;
    timeline_id: string;
    nodes: Record<string, VideoNode>;
    graph_id?: string;
    graph?: {
      nodes: any[];
      edges: any[];
      viewport?: {
        x: number;
        y: number;
        zoom: number;
      };
    };
  }

export interface Scene {
  id: string;
  nodes: VideoNode[];
}

export interface SceneData {
  chapter: string;
  scene: Scene;
}

export interface Chapter {
  chapter_id: string;
  story_id: string;
  title: string;
  title_img: string;
  transition_img: string;
  trailer_video_url: string;
  tags: string[];
  description: string;
  timeline_id: string;
}

export interface Story {
  story_id: string;
  title: string;
  description: string;
  chapters?: string[];
  love_interests?: string[];
}

export interface StoryDetail {
  story_id: string;
  title: string;
  description: string;
  chapters: Chapter[];
  love_interests: LoveInterest[];
}

export interface LoveInterest{
  love_interest_id: string;
  name: string;
  story_id : string;
  profile_img?: string;
  unlock_node?: string;  
  about_me: string;
  interests: string[];
}

export interface ChapterCreateDTO {
  title: string;
  description: string;
  trailer_video_url?: string;
  tags?: string[];
}

export interface ChapterUpdateDTO extends ChapterCreateDTO {
  timeline_id: string;
}

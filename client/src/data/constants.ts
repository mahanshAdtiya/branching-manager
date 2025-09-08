export const LOCAL_STORAGE_FLOW_KEY = 'reactFlowSceneGraph';

export enum NODE_TYPES {
  WITHOUT = 'Without',
  TIMED = 'Timed',
  UNTIMED = 'Untimed',
  EXPLORATIVE = 'Explorative',
}

// Shared base node defaults
const BASE_NODE_DEFAULTS = {
  videoId: 'New Node',
  hls_manifest_url: '',
  dash_manifest_url: '',
  transition_img: '',
  incoming_nodes: [],
};

// Default node values for each type
export const DEFAULT_NODES = {
  [NODE_TYPES.WITHOUT]: {
    type: NODE_TYPES.WITHOUT,
    ...BASE_NODE_DEFAULTS,
     defaultChoice: {
      targetId: '',
      targetNodeText: '',
      transition_img: '',
    },
  },

  [NODE_TYPES.TIMED]: {
    type: NODE_TYPES.TIMED,
    ...BASE_NODE_DEFAULTS,
    choices_appear_at: '0',
    choice_timer_duration: '0',
    choices: [],
    defaultChoice: {
      targetId: '',
      targetNodeText: '',
      transition_img: '',
    },
  },

  [NODE_TYPES.UNTIMED]: {
    type: NODE_TYPES.UNTIMED,
    ...BASE_NODE_DEFAULTS,
    choices_appear_at: '0',
    choices: [],
    loop: { start: '0', end: '0' },
  },

  [NODE_TYPES.EXPLORATIVE]: {
    type: NODE_TYPES.EXPLORATIVE,
    ...BASE_NODE_DEFAULTS,
    choices_appear_at: '0',
    loop: { start: '0', end: '0' },
    choices: [],
    key_info: '',
  },
};

// Game modes share one game loop. Each mode only changes the timer,
// rival speed, rival spawn distance, and score label.

export const MODE_CONFIG = {
  free: {
    id: 'free',
    label: 'Free Run',
    badge: 'No timer',
    durationMs: 0,
    rivalSpeed: 1,
    rule: 'No timer. Walk or run as long as you like and claim as many cells as you can.',
    scoreLabel: 'Cells claimed',
  },
  sprint: {
    id: 'sprint',
    label: 'Sprint',
    badge: '10 min',
    durationMs: 10 * 60 * 1000,
    rivalSpeed: 1,
    rule: '10 minute countdown. Score is the number of new cells you claim this run.',
    scoreLabel: 'New cells claimed',
  },
  raid: {
    id: 'raid',
    label: 'Raid',
    badge: '10 min',
    durationMs: 10 * 60 * 1000,
    rivalSpeed: 2,
    rule: '10 minute countdown. Rivals steal twice as fast and spawn close. Score is the cells you still own at the end.',
    scoreLabel: 'Cells owned',
  },
};

export const MODE_LIST = ['free', 'sprint', 'raid'].map((id) => MODE_CONFIG[id]);

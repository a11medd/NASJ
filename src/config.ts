/**
 * Default bundled music track playback settings for VIP invitations.
 */
export const MUSIC = {
  title: 'Perfect',
  artist: 'Ed Sheeran',
  fileUrl: `${import.meta.env.BASE_URL}audio/perfect.mp3`,
  remoteUrl: 'https://archive.org/download/fave2/Ed%20Sheeran%20-%20Perfect.mp3',
  fileStartSeconds: 2.8,
  youtube: [{ id: '2Vv-BfVoq4g', start: 20.4 }],
  volume: 0.85,
  fadeInMs: 1200,
} as const;

import { useEffect, useRef, useState } from 'react';
import { getDefaultPortraitPosition, getOccasionCoverImage, useLiveConfig } from '../liveConfig';

export function HeroVideo({ preview = false }: { preview?: boolean }) {
  const { config } = useLiveConfig();
  const src = config.portraitUrl || getOccasionCoverImage(config.occasion);
  const pos = config.portraitPosition || getDefaultPortraitPosition(config.occasion);
  const mediaStyle = {
    objectPosition: `${pos.x}% ${pos.y}%`,
    transform: pos.zoom !== 1 ? `scale(${pos.zoom})` : undefined,
    transformOrigin: `${pos.x}% ${pos.y}%`,
  };
  if (config.heroVideoUrl && !preview) return <CustomFilm url={config.heroVideoUrl} poster={src} />;
  return (
    <div className="hero-cine" aria-hidden="true">
      <img
        className="hero-media hero-cine__img"
        src={src}
        alt=""
        style={mediaStyle}
        fetchPriority="high"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

function CustomFilm({ url, poster }: { url: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const tryPlay = () => v.play().catch(() => undefined);
    tryPlay();
    window.addEventListener('touchstart', tryPlay, { passive: true });
    return () => window.removeEventListener('touchstart', tryPlay);
  }, []);

  return (
    <>
      <img className="hero-media" src={poster} alt="" draggable={false} />
      <video
        ref={ref}
        className={`hero-media hero-media--video${playing ? ' is-playing' : ''}`}
        src={url}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
      />
    </>
  );
}

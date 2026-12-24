import { useRef, useState } from 'react';
import { useLang } from '../i18n';
import { getLoc, getOccasionCoverImage, useLiveConfig } from '../liveConfig';
import { useStudioLang } from '../studioI18n';

export function buildOgCropFromDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const targetW = 1200;
      const targetH = 630;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);
      const srcRatio = img.width / img.height;
      const dstRatio = targetW / targetH;
      let sx = 0,
        sy = 0,
        sw = img.width,
        sh = img.height;
      if (srcRatio > dstRatio) {
        sw = img.height * dstRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / dstRatio;
        sy = (img.height - sh) * 0.42;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function readPhotoFileAsConfigPatch(file: File): Promise<{ portraitUrl: string; ogImageUrl: string } | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const ogCrop = await buildOgCropFromDataUrl(dataUrl);
        resolve({ portraitUrl: dataUrl, ogImageUrl: ogCrop });
      } else {
        resolve(null);
      }
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export function PhotoEditorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { config, setConfig } = useLiveConfig();
  const { lang } = useLang();
  const { studioDir, st } = useStudioLang();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  if (!open) return null;

  const activePhoto = config.portraitUrl || getOccasionCoverImage(config.occasion);
  const pos = config.portraitPosition || { x: 50, y: 78, zoom: 1 };
  const isDefaultPos = pos.x === 50 && pos.y === 78 && pos.zoom === 1;

  const updatePos = (patch: Partial<{ x: number; y: number; zoom: number }>) => {
    setConfig((prev) => ({
      ...prev,
      portraitPosition: {
        x: prev.portraitPosition?.x ?? 50,
        y: prev.portraitPosition?.y ?? 78,
        zoom: prev.portraitPosition?.zoom ?? 1,
        ...patch,
      },
    }));
  };

  const handleFile = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const patch = await readPhotoFileAsConfigPatch(file);
    if (patch) {
      setConfig((prev) => ({
        ...prev,
        ...patch,
        portraitPosition: { x: 50, y: 50, zoom: 1 },
      }));
    }
  };

  const groomText = getLoc(config.groom, lang);
  const brideText = getLoc(config.bride, lang);
  const previewTitle = config.showCoupleAmpersand && brideText ? `${groomText} & ${brideText}` : groomText;

  return (
    <div
      dir={studioDir}
      className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#D9C7B0] p-5 font-sans space-y-4 ${
          studioDir === 'rtl' ? 'text-right' : 'text-left'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#182437]">{st.photoModalTitle}</h3>
            <p className="text-xs text-[#5A6475] mt-0.5">{st.photoModalSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-2.5 py-1 text-sm font-bold text-[#5A6475] hover:bg-[#F8F4EC] hover:text-[#182437] cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Clickable / Droppable Live Hero Framing Preview */}
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`group relative rounded-2xl border-2 border-dashed p-3 cursor-pointer transition ${
            dragging
              ? 'border-[#C45116] bg-[#F8F4EC]'
              : 'border-[#D9C7B0] bg-[#F8F4EC]/60 hover:border-[#182437]'
          }`}
        >
          <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-stone-200 mb-3 relative">
            <img
              src={activePhoto}
              alt=""
              className="w-full h-full object-cover transition-transform duration-75"
              style={{
                objectPosition: `${pos.x}% ${pos.y}%`,
                transform: `scale(${pos.zoom})`,
                transformOrigin: `${pos.x}% ${pos.y}%`,
              }}
            />
            {/* Simulated Hero Title Overlay so user frames faces cleanly below text */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 pt-3 pb-6 px-3 text-center"
              style={{ background: 'linear-gradient(180deg, rgba(16,22,18,0.52) 0%, transparent 100%)' }}
            >
              <span className="block text-[10px] text-white/90 tracking-widest uppercase">
                {getLoc(config.heroKicker, lang)}
              </span>
              <span className="block text-sm font-serif font-bold text-white tracking-wider truncate">
                {previewTitle}
              </span>
            </div>

            <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <span className="rounded-full bg-white/95 text-[#182437] px-3.5 py-1.5 text-xs font-bold shadow">
                {st.s3PhotoChooseNew}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center text-center gap-1 py-0.5">
            <p className="text-xs font-bold text-[#182437]">{st.photoDropCta}</p>
            <p className="text-[11px] text-[#5A6475]">{st.photoDropHint}</p>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {/* Focal Point & Zoom Controls */}
        <div className="rounded-2xl bg-[#F8F4EC] border border-[#D9C7B0] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold text-[#182437]">{st.photoLiveHint}</p>
            {!isDefaultPos && (
              <button
                type="button"
                onClick={() => updatePos({ x: 50, y: 78, zoom: 1 })}
                className="shrink-0 text-[10.5px] font-bold text-[#C45116] hover:underline cursor-pointer"
              >
                {st.photoResetFrame}
              </button>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#182437]">
              <span>{st.photoZoomLabel}</span>
              <span className="font-mono font-semibold" dir="ltr">{Math.round(pos.zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={1.8}
              step={0.05}
              value={pos.zoom}
              onChange={(e) => updatePos({ zoom: Number(e.target.value) })}
              className="w-full accent-[#C45116] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#182437]">
                <span>{st.photoPosYLabel}</span>
                <span className="font-mono" dir="ltr">{pos.y}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={pos.y}
                onChange={(e) => updatePos({ y: Number(e.target.value) })}
                className="w-full accent-[#C45116] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#182437]">
                <span>{st.photoPosXLabel}</span>
                <span className="font-mono" dir="ltr">{pos.x}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={pos.x}
                onChange={(e) => updatePos({ x: Number(e.target.value) })}
                className="w-full accent-[#C45116] cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {config.portraitUrl ? (
            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  portraitUrl: '',
                  ogImageUrl: '',
                  portraitPosition: { x: 50, y: 78, zoom: 1 },
                }))
              }
              className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-3.5 py-2 text-xs font-bold hover:bg-red-100 cursor-pointer"
            >
              {st.s3ResetPhoto}
            </button>
          ) : (
            <span className="text-[11px] text-[#5A6475]">{st.photoUsingDefault}</span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#C45116] text-[#F8F4EC] px-5 py-2 text-xs font-bold hover:brightness-110 cursor-pointer shadow-xs"
          >
            {st.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

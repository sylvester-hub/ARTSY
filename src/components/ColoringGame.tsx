import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  LayoutGrid,
  Paintbrush,
  Pipette,
  Redo2,
  RotateCcw,
  SprayCan,
  Undo2
} from 'lucide-react';
import { COLORING_TEMPLATES } from '../data/coloringTemplates';
import { soundEngine } from '../utils/soundEngine';

type ToolMode = 'fill' | 'brush' | 'spray' | 'eraser' | 'eyedropper';

interface FillAction {
  kind: 'fill';
  regionId: string;
  prevColor: string;
  nextColor: string;
}

const PALETTE_SWATCHES = [
  '#0D6EBD',
  '#1E3A8A',
  '#4F86C6',
  '#8FC1E3',
  '#F5C438',
  '#E87A24',
  '#B83A32',
  '#2E6F40',
  '#5A7D5C',
  '#2B333C',
  '#8B6D4E',
  '#FFFFFF'
];

export function ColoringGame() {
  const [templateIdx, setTemplateIdx] = useState(0);
  const template = COLORING_TEMPLATES[templateIdx];

  const [tool, setTool] = useState<ToolMode>('fill');
  const [activeColor, setActiveColor] = useState('#0D6EBD');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [regionFills, setRegionFills] = useState<Record<string, string>>({});
  const [undoStack, setUndoStack] = useState<FillAction[]>([]);
  const [redoStack, setRedoStack] = useState<FillAction[]>([]);

  const freehandCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorPickerInputRef = useRef<HTMLInputElement | null>(null);
  const drawingRef = useRef(false);

  // Reset fills & freehand layer when switching template
  useEffect(() => {
    setRegionFills({});
    setUndoStack([]);
    setRedoStack([]);
    const canvas = freehandCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [template.id]);

  const handleRegionClick = (regionId: string) => {
    if (tool === 'eyedropper') {
      const sampled = regionFills[regionId] ?? '#FFFFFF';
      setActiveColor(sampled);
      setTool('fill');
      soundEngine.playTap();
      return;
    }

    if (tool === 'fill' || tool === 'eraser') {
      const targetColor = tool === 'eraser' ? '#FFFFFF' : activeColor;
      const prevColor = regionFills[regionId] ?? '#FFFFFF';
      if (prevColor === targetColor) return;

      setRegionFills((prev) => ({ ...prev, [regionId]: targetColor }));
      setUndoStack((prev) => [
        ...prev,
        { kind: 'fill', regionId, prevColor, nextColor: targetColor }
      ]);
      setRedoStack([]);
      soundEngine.playSnap();
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    soundEngine.playTap();
    const last = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, last]);
    setRegionFills((prev) => ({ ...prev, [last.regionId]: last.prevColor }));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    soundEngine.playTap();
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, next]);
    setRegionFills((prev) => ({ ...prev, [next.regionId]: next.nextColor }));
  };

  const handleClearAll = () => {
    soundEngine.playTap();
    setRegionFills({});
    setUndoStack([]);
    setRedoStack([]);
    const canvas = freehandCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = freehandCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const paintSpray = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = activeColor;
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 14;
      ctx.fillRect(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, 2, 2);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool !== 'brush' && tool !== 'spray' && tool !== 'eraser') return;
    const canvas = freehandCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    drawingRef.current = true;
    const { x, y } = getCanvasPoint(e);
    if (tool === 'spray') {
      paintSpray(ctx, x, y);
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    soundEngine.playTap();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = freehandCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getCanvasPoint(e);
    if (tool === 'spray') {
      paintSpray(ctx, x, y);
    } else if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineTo(x, y);
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    } else if (tool === 'brush') {
      ctx.lineTo(x, y);
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleExportPng = () => {
    const svgEl = document.getElementById('coloring-vector-svg');
    const freeCanvas = freehandCanvasRef.current;
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const out = document.createElement('canvas');
      out.width = 1200;
      out.height = 840;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(img, 0, 0, out.width, out.height);
        if (freeCanvas) {
          ctx.drawImage(freeCanvas, 0, 0, out.width, out.height);
        }
        const a = document.createElement('a');
        a.download = `artsy-${template.id}.png`;
        a.href = out.toDataURL('image/png');
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
    soundEngine.playCelebration();
  };

  const isFreehandActive = tool === 'brush' || tool === 'spray';

  return (
    <div className="max-w-[780px] mx-auto px-4 pt-3 pb-10">
      {/* Masterpiece Line-Art Template Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-black text-[#3E352B]">دست به قلم شو!</h1>
          <p className="text-xs text-[#6C5F4E]">
            {template.title} · {template.artist} (روی هر بخش کلیک کنید یا با قلم‌مو رنگ بزنید)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="انتخاب طرح خطی">
          {COLORING_TEMPLATES.map((tpl, idx) => (
            <button
              key={tpl.id}
              type="button"
              role="tab"
              aria-selected={idx === templateIdx}
              onClick={() => {
                soundEngine.playTap();
                setTemplateIdx(idx);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                idx === templateIdx
                  ? 'bg-[#444D36] text-[#F5E9C7] border-[#444D36]'
                  : 'bg-[#DED2B4] text-[#4D4438] border-[#A89B7C] hover:bg-[#D2C3A0]'
              }`}
            >
              {tpl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Coloring Canvas Box matching page_paint_b141600d.jpg */}
      <div className="max-w-[600px] mx-auto bg-white border-[3px] border-[#C7BA97] rounded-[12px] overflow-hidden shadow-md relative">
        <svg
          id="coloring-vector-svg"
          data-testid="coloring-svg"
          viewBox={template.viewBox}
          className="w-full h-auto block select-none"
        >
          {template.regions.map((region) => {
            const fill = regionFills[region.id] ?? '#FFFFFF';
            return (
              <path
                key={region.id}
                data-testid={`region-${region.id}`}
                d={region.d}
                fill={fill}
                stroke="#181510"
                strokeWidth={region.strokeWidth ?? 2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                onClick={() => handleRegionClick(region.id)}
                className="cursor-pointer hover:brightness-95 transition-[filter]"
              />
            );
          })}
          {template.accentLines.map((line, idx) => (
            <path
              key={idx}
              d={line.d}
              fill="none"
              stroke="#181510"
              strokeWidth={line.strokeWidth ?? 2}
              strokeLinecap="round"
              pointerEvents="none"
            />
          ))}
        </svg>

        {/* Freehand Brush / Spray Overlay Canvas */}
        <canvas
          ref={freehandCanvasRef}
          width={600}
          height={420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`absolute inset-0 w-full h-full ${
            isFreehandActive ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
          }`}
        />
      </div>

      {/* Exact 2-Row x 4-Column Tool Grid from page_paint_b141600d.jpg */}
      <div
        dir="ltr"
        className="max-w-[330px] mx-auto mt-6 grid grid-cols-4 gap-3 place-items-center"
      >
        {/* Row 1: 3x3 Palette Grid, Eraser, Spray, Paintbrush */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setTool('fill');
            setPaletteOpen((v) => !v);
          }}
          aria-label="پالت رنگ و سطل پرکردن"
          aria-pressed={tool === 'fill'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
            tool === 'fill'
              ? 'bg-[#DDD1B4] ring-2 ring-[#5E4A35] text-[#4E3D29]'
              : 'text-[#5E4A35] hover:bg-[#E7DCB9]'
          }`}
        >
          <LayoutGrid className="w-9 h-9" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setTool('eraser');
          }}
          aria-label="پاک‌کن"
          aria-pressed={tool === 'eraser'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
            tool === 'eraser'
              ? 'bg-[#DDD1B4] ring-2 ring-[#5E4A35] text-[#4E3D29]'
              : 'text-[#5E4A35] hover:bg-[#E7DCB9]'
          }`}
        >
          <Eraser className="w-9 h-9" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setTool('spray');
          }}
          aria-label="اسپری رنگ"
          aria-pressed={tool === 'spray'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
            tool === 'spray'
              ? 'bg-[#DDD1B4] ring-2 ring-[#5E4A35] text-[#4E3D29]'
              : 'text-[#5E4A35] hover:bg-[#E7DCB9]'
          }`}
        >
          <SprayCan className="w-9 h-9" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setTool('brush');
          }}
          aria-label="قلم‌مو"
          aria-pressed={tool === 'brush'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
            tool === 'brush'
              ? 'bg-[#DDD1B4] ring-2 ring-[#5E4A35] text-[#4E3D29]'
              : 'text-[#5E4A35] hover:bg-[#E7DCB9]'
          }`}
        >
          <Paintbrush className="w-9 h-9" strokeWidth={1.8} />
        </button>

        {/* Row 2: Active Color Swatch, Eyedropper, Undo, Redo */}
        <div className="relative">
          <input
            ref={colorPickerInputRef}
            type="color"
            value={activeColor}
            onChange={(e) => setActiveColor(e.target.value)}
            aria-label="انتخابگر رنگ دلخواه"
            className="sr-only"
          />
          <button
            type="button"
            data-testid="active-color-swatch"
            onClick={() => {
              soundEngine.playTap();
              setPaletteOpen((v) => !v);
            }}
            onDoubleClick={() => colorPickerInputRef.current?.click()}
            aria-label="رنگ انتخاب‌شده"
            style={{ backgroundColor: activeColor }}
            className="w-12 h-12 rounded-[12px] border-[2.5px] border-[#5E4A35] shadow-xs hover:scale-105 transition-transform"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setTool('eyedropper');
          }}
          aria-label="قطره‌چکان"
          aria-pressed={tool === 'eyedropper'}
          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
            tool === 'eyedropper'
              ? 'bg-[#DDD1B4] ring-2 ring-[#5E4A35] text-[#4E3D29]'
              : 'text-[#5E4A35] hover:bg-[#E7DCB9]'
          }`}
        >
          <Pipette className="w-9 h-9" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          aria-label="بازگشت"
          className="w-14 h-14 rounded-xl flex items-center justify-center text-[#5E4A35] hover:bg-[#E7DCB9] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
        >
          <Undo2 className="w-9 h-9" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={handleRedo}
          disabled={redoStack.length === 0}
          aria-label="پیشروی"
          className="w-14 h-14 rounded-xl flex items-center justify-center text-[#5E4A35] hover:bg-[#E7DCB9] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
        >
          <Redo2 className="w-9 h-9" strokeWidth={1.8} />
        </button>
      </div>

      {/* Expandable / Quick Color Swatch Strip */}
      <div
        className={`max-w-[520px] mx-auto mt-5 bg-[#E7DCB9] border border-[#B5A888] rounded-2xl p-3 transition-all ${
          paletteOpen ? 'ring-2 ring-[#5E4A35]/40' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PALETTE_SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`انتخاب رنگ ${hex}`}
              onClick={() => {
                soundEngine.playTap();
                setActiveColor(hex);
                if (tool === 'eraser' || tool === 'eyedropper') setTool('fill');
              }}
              style={{ backgroundColor: hex }}
              className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                activeColor.toLowerCase() === hex.toLowerCase()
                  ? 'border-[#3E352B] scale-115 ring-2 ring-[#444D36]'
                  : 'border-[#FFF8EB]'
              }`}
            />
          ))}
          <button
            type="button"
            onClick={() => colorPickerInputRef.current?.click()}
            className="px-3 py-1 rounded-full bg-[#D9CEB2] border border-[#9D9676] text-xs font-bold text-[#3E352B] hover:bg-[#CDC0A0]"
          >
            رنگ دلخواه
          </button>
        </div>
      </div>

      {/* Action Buttons: Clear & Save PNG */}
      <div className="flex items-center justify-center gap-3 mt-4">
        <button
          type="button"
          onClick={handleClearAll}
          className="px-5 py-2 rounded-full bg-[#DED2B4] border border-[#A89B7C] text-xs font-extrabold text-[#4D4438] hover:bg-[#D2C3A0] flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>پاک کردن بوم</span>
        </button>

        <button
          type="button"
          onClick={handleExportPng}
          className="px-5 py-2 rounded-full bg-[#444D36] text-[#F5E9C7] text-xs font-extrabold hover:bg-[#323A27] flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>ذخیره نقاشی</span>
        </button>
      </div>
    </div>
  );
}

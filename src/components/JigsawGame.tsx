import { useEffect, useMemo, useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import {
  JIGSAW_LEVELS,
  generateJigsawEdges,
  getJigsawLevelConfig,
  isJigsawSolved,
  shuffleIndices,
  toPersianDigits,
  type PieceEdges
} from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';

interface JigsawGameProps {
  onCelebrate: () => void;
}

/**
 * Generates an SVG path for a 100x100 jigsaw piece with tabs (+1), blanks (-1), or flat (0) edges.
 */
function buildPiecePath(edges: PieceEdges): string {
  const s = 100;
  const tab = 22;
  const neck = 14;
  const p1 = 36;
  const p2 = 64;

  const parts: string[] = [`M 0 0`];

  // Top edge (0,0) -> (100,0)
  if (edges.top === 0) {
    parts.push(`L ${s} 0`);
  } else {
    const dir = -edges.top; // outward is negative Y
    parts.push(
      `L ${p1} 0`,
      `C ${p1 + 4} ${dir * 6}, ${p1 - 4} ${dir * tab}, ${50} ${dir * tab}`,
      `C ${p2 + 4} ${dir * tab}, ${p2 - 4} ${dir * 6}, ${p2} 0`,
      `L ${s} 0`
    );
  }

  // Right edge (100,0) -> (100,100)
  if (edges.right === 0) {
    parts.push(`L ${s} ${s}`);
  } else {
    const dir = edges.right; // outward is +X
    parts.push(
      `L ${s} ${p1}`,
      `C ${s + dir * 6} ${p1 + 4}, ${s + dir * tab} ${p1 - 4}, ${s + dir * tab} ${50}`,
      `C ${s + dir * tab} ${p2 + 4}, ${s + dir * 6} ${p2 - 4}, ${s} ${p2}`,
      `L ${s} ${s}`
    );
  }

  // Bottom edge (100,100) -> (0,100)
  if (edges.bottom === 0) {
    parts.push(`L 0 ${s}`);
  } else {
    const dir = edges.bottom; // outward is +Y
    parts.push(
      `L ${p2} ${s}`,
      `C ${p2 - 4} ${s + dir * 6}, ${p2 + 4} ${s + dir * tab}, ${50} ${s + dir * tab}`,
      `C ${p1 - 4} ${s + dir * tab}, ${p1 + 4} ${s + dir * 6}, ${p1} ${s}`,
      `L 0 ${s}`
    );
  }

  // Left edge (0,100) -> (0,0)
  if (edges.left === 0) {
    parts.push(`L 0 0`);
  } else {
    const dir = -edges.left; // outward is -X
    parts.push(
      `L 0 ${p2}`,
      `C ${dir * 6} ${p2 - 4}, ${dir * tab} ${p2 + 4}, ${dir * tab} ${50}`,
      `C ${dir * tab} ${p1 - 4}, ${dir * 6} ${p1 + 4}, 0 ${p1}`,
      `L 0 0`
    );
  }

  // Keep neck referenced neatly in closure
  void neck;
  parts.push('Z');
  return parts.join(' ');
}

interface JigsawPieceSvgProps {
  pieceIndex: number;
  rows: number;
  cols: number;
  image: string;
  edge: PieceEdges;
  selected?: boolean;
  uid: string;
}

function JigsawPieceSvg({
  pieceIndex,
  rows,
  cols,
  image,
  edge,
  selected,
  uid
}: JigsawPieceSvgProps) {
  const row = Math.floor(pieceIndex / cols);
  const col = pieceIndex % cols;
  const path = useMemo(() => buildPiecePath(edge), [edge]);
  const clipId = `clip-${uid}-${pieceIndex}`;

  return (
    <svg
      viewBox="-26 -26 152 152"
      className={`w-full h-full overflow-visible select-none ${
        selected ? 'drop-shadow-[0_0_6px_rgba(68,77,54,0.9)]' : 'drop-shadow-xs'
      }`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <image
          href={image}
          x={-col * 100}
          y={-row * 100}
          width={cols * 100}
          height={rows * 100}
          preserveAspectRatio="none"
        />
      </g>
      <path
        d={path}
        fill="none"
        stroke={selected ? '#444D36' : '#2D2418'}
        strokeWidth={selected ? 3.5 : 2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function JigsawGame({ onCelebrate }: JigsawGameProps) {
  const [level, setLevel] = useState(1);
  const config = getJigsawLevelConfig(level);
  const totalPieces = config.rows * config.cols;

  const edges = useMemo(
    () => generateJigsawEdges(config.rows, config.cols),
    [config.rows, config.cols]
  );

  const [trayPieces, setTrayPieces] = useState<number[]>(() => shuffleIndices(totalPieces));
  const [boardSlots, setBoardSlots] = useState<Record<number, number>>({});
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [draggedPiece, setDraggedPiece] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);

  const resetLevel = (targetLevel = level) => {
    const cfg = getJigsawLevelConfig(targetLevel);
    const count = cfg.rows * cfg.cols;
    setTrayPieces(shuffleIndices(count));
    setBoardSlots({});
    setSelectedPiece(null);
    setDraggedPiece(null);
    setSolved(false);
  };

  useEffect(() => {
    resetLevel(level);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const placePieceInSlot = (pieceIdx: number, slotIdx: number) => {
    if (solved) return;

    const nextBoard = { ...boardSlots };
    for (const [sKey, pVal] of Object.entries(nextBoard)) {
      if (pVal === pieceIdx) {
        delete nextBoard[Number(sKey)];
      }
    }

    const displacedPiece = nextBoard[slotIdx];
    nextBoard[slotIdx] = pieceIdx;

    const nextTray = trayPieces.filter((p) => p !== pieceIdx);
    if (displacedPiece !== undefined && displacedPiece !== pieceIdx) {
      nextTray.push(displacedPiece);
    }

    setBoardSlots(nextBoard);
    setTrayPieces(nextTray);
    setSelectedPiece(null);

    const isNowSolved = isJigsawSolved(nextBoard, totalPieces);
    if (isNowSolved) {
      setSolved(true);
      soundEngine.playCelebration();
      onCelebrate();
    } else if (pieceIdx === slotIdx) {
      soundEngine.playSnap();
    } else {
      soundEngine.playTap();
    }
  };

  const returnPieceToTray = (slotIdx: number) => {
    if (solved) return;
    const pieceIdx = boardSlots[slotIdx];
    if (pieceIdx === undefined) return;
    soundEngine.playTap();
    setBoardSlots((prev) => {
      const next = { ...prev };
      delete next[slotIdx];
      return next;
    });
    setTrayPieces((prev) => (prev.includes(pieceIdx) ? prev : [...prev, pieceIdx]));
  };

  const placedCorrectCount = Object.entries(boardSlots).filter(
    ([slot, piece]) => Number(slot) === piece
  ).length;

  return (
    <div className="max-w-[960px] mx-auto px-4 pt-3 pb-10">
      {/* Level Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-black text-[#3E352B]">جورچین شاهکارها</h1>
          <p className="text-xs sm:text-sm text-[#6C5F4E]">
            {config.artworkTitle} · {config.artist} ({toPersianDigits(config.rows)}×
            {toPersianDigits(config.cols)} قطعه)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="سطح جورچین">
          {JIGSAW_LEVELS.map((lvl) => (
            <button
              key={lvl.level}
              type="button"
              role="tab"
              aria-selected={lvl.level === level}
              onClick={() => {
                soundEngine.playTap();
                setLevel(lvl.level);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                lvl.level === level
                  ? 'bg-[#444D36] text-[#F5E9C7] border-[#444D36]'
                  : 'bg-[#DED2B4] text-[#4D4438] border-[#A89B7C] hover:bg-[#D2C3A0]'
              }`}
            >
              مرحله {toPersianDigits(lvl.level)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Board + Piece Tray matching page_puzzles_a2722b3b.jpg */}
      <div
        dir="ltr"
        className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start"
      >
        {/* Left: Jigsaw Board Frame */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[460px] bg-[#E8DCC0] border-2 border-[#B9AD8A] rounded-[18px] p-2.5 shadow-sm">
            <div
              data-testid="jigsaw-board"
              className="relative w-full aspect-square bg-[#DDD0B0] rounded-[12px] border border-[#7C715C] overflow-hidden"
            >
              {/* Hint background preview */}
              {showHint && (
                <img
                  src={config.image}
                  alt="پیش‌نمایش راهنما"
                  className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                />
              )}

              {/* Grid Slots */}
              <div
                className="relative w-full h-full grid"
                style={{
                  gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${config.rows}, minmax(0, 1fr))`
                }}
              >
                {Array.from({ length: totalPieces }, (_, slotIdx) => {
                  const placedPieceIdx = boardSlots[slotIdx];
                  const isPlaced = placedPieceIdx !== undefined;
                  const isCorrectSpot = placedPieceIdx === slotIdx;

                  return (
                    <div
                      key={slotIdx}
                      data-testid={`jigsaw-slot-${slotIdx}`}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedPiece !== null) {
                          placePieceInSlot(draggedPiece, slotIdx);
                          setDraggedPiece(null);
                        }
                      }}
                      className={`relative border border-dashed border-[#8E8168]/45 transition-colors ${
                        selectedPiece !== null && !isPlaced
                          ? 'hover:bg-[#7D938B]/25 cursor-pointer'
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`خانه جورچین ${toPersianDigits(slotIdx + 1)}`}
                        onClick={() => {
                          if (selectedPiece !== null) {
                            placePieceInSlot(selectedPiece, slotIdx);
                          } else if (isPlaced) {
                            returnPieceToTray(slotIdx);
                          }
                        }}
                        className="w-full h-full block focus:outline-none"
                      >
                        {isPlaced && (
                          <div
                            draggable={!solved}
                            onDragStart={() => setDraggedPiece(placedPieceIdx)}
                            className={`absolute inset-[-26%] pointer-events-auto ${
                              isCorrectSpot ? 'z-10' : 'z-20'
                            }`}
                          >
                            <JigsawPieceSvg
                              pieceIndex={placedPieceIdx}
                              rows={config.rows}
                              cols={config.cols}
                              image={config.image}
                              edge={edges[placedPieceIdx]}
                              uid={`board-${level}`}
                            />
                          </div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Solved Victory Banner */}
          {solved && (
            <div
              dir="rtl"
              data-testid="jigsaw-victory-banner"
              className="mt-4 w-full max-w-[460px] bg-[#D6D4AD] border-2 border-[#444D36] rounded-2xl p-4 text-center shadow-md"
            >
              <p className="text-lg font-black text-[#3E352B]">
                آفرین! تابلوی «{config.artworkTitle}» تکمیل شد!
              </p>
              {level < JIGSAW_LEVELS.length && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setLevel((l) => Math.min(JIGSAW_LEVELS.length, l + 1));
                  }}
                  className="mt-2.5 px-6 py-1.5 rounded-full bg-[#444D36] text-[#F5E9C7] text-sm font-bold hover:bg-[#323A27]"
                >
                  رفتن به مرحله {toPersianDigits(level + 1)} ←
                </button>
              )}
            </div>
          )}

          {/* Bottom Controls: شروع دوباره (left) & راهنما (right) matching mockup */}
          <div
            dir="rtl"
            className="w-full max-w-[460px] flex items-center justify-between mt-5 gap-3"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setShowHint((h) => !h);
              }}
              aria-pressed={showHint}
              className={`px-6 py-2 rounded-full border text-sm font-extrabold flex items-center gap-2 transition-colors ${
                showHint
                  ? 'bg-[#C9BC9A] border-[#7C715C] text-[#3E352B]'
                  : 'bg-[#DED2B4] border-[#A89B7C] text-[#5B5041] hover:bg-[#D2C3A0]'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>راهنما</span>
            </button>

            <span className="text-xs font-bold text-[#6C5F4E] tabular-nums">
              {toPersianDigits(placedCorrectCount)} / {toPersianDigits(totalPieces)} صحیح
            </span>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                resetLevel(level);
              }}
              className="px-6 py-2 rounded-full bg-[#DED2B4] border border-[#A89B7C] text-sm font-extrabold text-[#5B5041] hover:bg-[#D2C3A0] flex items-center gap-2 transition-colors"
            >
              <span>شروع دوباره</span>
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Piece Tray Panel matching page_puzzles_a2722b3b.jpg */}
        <div dir="rtl" className="relative pt-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 px-6 py-1 rounded-full bg-[#C6B999] border border-[#9D9676] text-sm font-extrabold text-[#4E4436] whitespace-nowrap shadow-xs">
            قطعات جورچین
          </div>

          <div
            data-testid="jigsaw-tray"
            className="bg-[#DFD3B4] border-2 border-[#A89B7C] rounded-[20px] pt-7 pb-4 px-3 min-h-[380px] max-h-[460px] overflow-y-auto"
          >
            {trayPieces.length === 0 ? (
              <div className="h-60 flex items-center justify-center text-sm font-bold text-[#6C5F4E] text-center px-4">
                همه قطعات روی صفحه قرار گرفته‌اند!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 p-2">
                {trayPieces.map((pieceIdx) => {
                  const isSelected = selectedPiece === pieceIdx;
                  return (
                    <button
                      key={pieceIdx}
                      type="button"
                      draggable
                      data-testid={`jigsaw-piece-${pieceIdx}`}
                      aria-label={`قطعه شماره ${toPersianDigits(pieceIdx + 1)}`}
                      onDragStart={() => setDraggedPiece(pieceIdx)}
                      onClick={() => {
                        soundEngine.playTap();
                        setSelectedPiece((prev) => (prev === pieceIdx ? null : pieceIdx));
                      }}
                      className={`relative aspect-square p-1 rounded-xl transition-transform focus:outline-none ${
                        isSelected
                          ? 'bg-[#C8BE9C] ring-2 ring-[#444D36] scale-105'
                          : 'hover:bg-[#D4C7A6]'
                      }`}
                    >
                      <JigsawPieceSvg
                        pieceIndex={pieceIdx}
                        rows={config.rows}
                        cols={config.cols}
                        image={config.image}
                        edge={edges[pieceIdx]}
                        selected={isSelected}
                        uid={`tray-${level}`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

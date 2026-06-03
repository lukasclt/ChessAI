import React from "react";
import { cn } from "@/src/lib/utils";
import { Chess, Square } from "chess.js";

const PIECE_ICONS = {
  w: { p: "♙", r: "♖", n: "♘", b: "♗", q: "♕", k: "♔" },
  b: { p: "♟", r: "♜", n: "♞", b: "♝", q: "♛", k: "♚" }
};

interface ChessBoardProps {
  game: Chess;
  pieceModels: Map<string, string>;
  lastMove: { from: string, to: string } | null;
  activeThoughts: string | null;
}

export function ChessBoard({ game, pieceModels, lastMove, activeThoughts }: ChessBoardProps) {
  const board = game.board();

  return (
    <div className={cn(
      "grid grid-cols-8 grid-rows-8 w-full max-w-[290px] xs:max-w-[340px] sm:max-w-[420px] md:max-w-[500px] lg:max-w-[450px] xl:max-w-[560px] 2xl:max-w-[680px]",
      "aspect-square border border-[#222] bg-[#050505] shrink-0",
      "shadow-[0_0_50px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
    )}>
      {board.map((row, rIdx) => 
        row.map((piece, cIdx) => {
          const squareName = String.fromCharCode('a'.charCodeAt(0) + cIdx) + (8 - rIdx) as Square;
          const isDark = (rIdx + cIdx) % 2 === 1;
          const isHighlight = lastMove?.from === squareName || lastMove?.to === squareName;
          
          const modelName = piece ? pieceModels.get(squareName) : undefined;
          const shortModelName = modelName?.split('/')[1] || modelName?.split('-')[0] || modelName;
          
          // Check if this specific piece is currently broadcasting thoughts
          const isThinking = piece && activeThoughts && modelName === activeThoughts;

          return (
            <div
              key={`${squareName}`}
              className={cn(
                "relative flex flex-col items-center justify-center font-mono transition-all duration-300 select-none",
                isDark ? "bg-[#0b0b0d]" : "bg-[#141416]",
                isHighlight && "bg-[#eab308]/10 border border-t-[#eab308]/20 border-b-[#eab308]/20 border-l-transparent border-r-transparent",
                isThinking && (piece.color === 'w' 
                  ? "bg-[#eab308]/15 ring-2 ring-[#eab308] shadow-[0_0_15px_rgba(234,179,8,0.3)] z-20" 
                  : "bg-[#3b82f6]/15 ring-2 ring-[#3b82f6] shadow-[0_0_15px_rgba(59,130,246,0.3)] z-20")
              )}
            >
              {/* Grid location hint in corners */}
              {(rIdx === 7 || cIdx === 0) && (
                <span className="absolute bottom-0.5 right-1 text-[6px] text-white/10 font-mono scale-[0.8] select-none pointer-events-none">
                  {squareName}
                </span>
              )}

              {piece && (
                <div className={cn(
                  "z-10 text-center flex flex-col items-center justify-center leading-none transition-all duration-300 w-full px-0.5",
                  piece.color === 'w' 
                    ? "text-[#eab308] drop-shadow-[0_0_6px_rgba(234,179,8,0.3)]" 
                    : "text-[#3b82f6] drop-shadow-[0_0_6px_rgba(59,130,246,0.4)]",
                  isThinking && "scale-105 animate-pulse"
                )}>
                  {/* Model parameter overlay */}
                  <span className={cn(
                    "text-[6px] xs:text-[7px] sm:text-[9px] font-bold font-mono tracking-tighter truncate max-w-full block leading-none mb-0.5",
                    piece.color === 'w' ? "text-amber-400" : "text-blue-400"
                  )}>
                    {shortModelName}
                  </span>
                  
                  {/* Master SVG reference for perfect crisp TV & Mobile unicode scaling */}
                  <span className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl select-none font-display leading-none">
                    {PIECE_ICONS[piece.color as 'w'|'b'][piece.type as 'p'|'r'|'n'|'b'|'q'|'k']}
                  </span>
                </div>
              )}
              
              {/* High-tech scanner overlay line for thinking node */}
              {isThinking && (
                <div className="absolute inset-x-0 top-0 h-[2px] bg-white opacity-80 animate-bounce"></div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}


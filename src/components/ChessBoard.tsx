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
    <div className="grid grid-cols-8 grid-rows-8 w-[280px] h-[280px] sm:w-[400px] sm:h-[400px] md:w-[520px] md:h-[520px] border-4 border-[#1a1a1a] shrink-0">
      {board.map((row, rIdx) => 
        row.map((piece, cIdx) => {
          const squareName = String.fromCharCode('a'.charCodeAt(0) + cIdx) + (8 - rIdx) as Square;
          const isDark = (rIdx + cIdx) % 2 === 1;
          const isHighlight = lastMove?.from === squareName || lastMove?.to === squareName;
          
          const modelName = piece ? pieceModels.get(squareName) : undefined;
          const shortModelName = modelName?.split('/')[1] || modelName?.split('-')[0] || modelName;
          
          return (
            <div
              key={`${squareName}`}
              className={cn(
                "relative flex items-center justify-center font-black text-[10px] sm:text-xs uppercase",
                isDark ? "bg-[#0d0d0d]" : "bg-[#1a1a1a]",
                isHighlight && "bg-[#222]" 
              )}
            >
              {piece && (
                <div className={cn(
                  "z-10 text-center flex flex-col items-center justify-center leading-none",
                  piece.color === 'w' ? "text-[#eab308]" : "text-[#3b82f6]"
                )}>
                  <span className="text-[7px] sm:text-[9px] font-bold opacity-80 truncate max-w-[90%] block mb-[2px]">
                    {shortModelName}
                  </span>
                  <span className="text-2xl sm:text-4xl md:text-5xl -mt-1">{PIECE_ICONS[piece.color as 'w'|'b'][piece.type as 'p'|'r'|'n'|'b'|'q'|'k']}</span>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

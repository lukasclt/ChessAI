import React, { useState, useEffect, useRef } from "react";
import { Chess, Move } from "chess.js";
import { cn } from "./lib/utils";
import { GamePhase, ChatMessage } from "./lib/types";
import { initializePieceModels } from "./lib/models";
import { setupMusic, playMusic, pauseMusic, setMusicVolume, speakLines, playSfxMove, playSfxCapture, playSfxCheck, playSfxVictory } from "./lib/audio";
import { generateCoordinationChat, generateNarration, getCelebrationPhrases } from "./lib/chat-generator";
import { GpuStats } from "./components/GpuStats";
import { ChessBoard } from "./components/ChessBoard";
import { ChatBox } from "./components/ChatBox";
import { AudioSettings } from "./components/AudioSettings";

export default function App() {
  const [phase, setPhase] = useState<GamePhase>("INIT");
  const [game, setGame] = useState(new Chess());
  const [pieceModels, setPieceModels] = useState<Map<string, string>>(new Map());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [activeThoughts, setActiveThoughts] = useState<string | null>(null);
  const [bootLog, setBootLog] = useState<string[]>([]);
  
  // Game control & Audio settings
  const [lang, setLang] = useState("pt-BR");
  const [volume, setVolume] = useState(0.8);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [gameSpeed, setGameSpeed] = useState<"normal" | "fast" | "turbo" | "instant">("fast");

  const [turnCounter, setTurnCounter] = useState(0);

  // Initialize
  useEffect(() => {
    // Simulated boot sequence
    const models = initializePieceModels();
    setPieceModels(models);
    
    const bootSequence = [
      "Initializing CUDA tensors...",
      "Allocating VRAM across cluster...",
      "Loading 32 HuggingFace models into memory..."
    ];
    
    let counter = 0;
    const interval = setInterval(() => {
      if (counter < bootSequence.length) {
        setBootLog(prev => [...prev, bootSequence[counter]]);
        counter++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setPhase("CONFIG");
          setupMusic();
        }, 400);
      }
    }, 200);

    return () => clearInterval(interval);
  }, []);

  // Music handling
  useEffect(() => {
    setMusicVolume(volume * 0.4); // Music uses a lower base volume to not overpower TTS
    if (musicEnabled && phase === "PLAYING") {
      playMusic();
    } else {
      pauseMusic();
    }
  }, [musicEnabled, phase, volume]);

  // Main Game Loop
  useEffect(() => {
    if (phase !== "PLAYING" || game.isGameOver()) {
      if (game.isGameOver() && phase === "PLAYING") setPhase("ENDED");
      return;
    }

    const runTurn = async () => {
      const turnColor = game.turn();
      const possibleMoves = game.moves({ verbose: true });
      
      if (possibleMoves.length === 0) {
        setPhase("ENDED");
        return;
      }

      // 1. Pick a random move
      const move = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
      const isCapture = !!move.captured || move.san.includes('x');
      const isCheck = move.san.includes('+') || move.san.includes('#');

      // 2. Identify active team models
      const teamModelsOnBoard: string[] = [];
      pieceModels.forEach((mod, sq) => {
        const piece = game.get(sq as any);
        if (piece && piece.color === turnColor) {
          teamModelsOnBoard.push(mod);
        }
      });

      // 3. Generate coordination chat checking for gameSpeed speaker bounds
      const maxSpeakers = gameSpeed === "normal" ? 3 : gameSpeed === "fast" ? 2 : gameSpeed === "turbo" ? 2 : 1;
      const chatStruct = generateCoordinationChat(turnColor, move.san, teamModelsOnBoard, lang, isCapture, isCheck, maxSpeakers);
      
      // Simulate chat typing and speaking with unique voices
      for (const c of chatStruct) {
        setActiveThoughts(c.sender);
        setMessages(prev => [...prev, { id: Math.random().toString(), sender: c.sender, text: c.text, team: turnColor }]);
        
        if (gameSpeed !== "instant") {
          await speakLines([{ text: c.text, lang: c.lang, modelName: c.sender }], lang, volume, gameSpeed);
          const speechDelay = gameSpeed === "turbo" ? 20 : gameSpeed === "fast" ? 50 : 100;
          await new Promise(r => setTimeout(r, speechDelay));
        } else {
          await new Promise(r => setTimeout(r, 15));
        }
      }
      setActiveThoughts(null);

      // 4. Update the game state with the chosen move
      const modelNameMakingMove = pieceModels.get(move.from)!;
      
      const newGame = new Chess(game.fen());
      newGame.move(move.san);
      
      // Update piece model map (move the identity)
      const newModels = new Map<string, string>(pieceModels);
      newModels.delete(move.from);
      newModels.set(move.to, modelNameMakingMove);
      // Handle castling rook movement identity transfer roughly
      if (move.flags.includes('k') || move.flags.includes('q')) {
        // Find the rook that moved
        const rank = turnColor === 'w' ? '1' : '8';
        if (move.flags.includes('k')) {
          newModels.set(`f${rank}`, newModels.get(`h${rank}`) || "Rook-Bot");
          newModels.delete(`h${rank}`);
        } else {
          newModels.set(`d${rank}`, newModels.get(`a${rank}`) || "Rook-Bot");
          newModels.delete(`a${rank}`);
        }
      }

      setPieceModels(newModels);
      setGame(newGame);
      setLastMove({ from: move.from, to: move.to });

      // Play retro NES Sound Effects
      if (newGame.isGameOver()) {
        playSfxVictory();
      } else if (newGame.isCheck()) {
        playSfxCheck();
      } else if (isCapture) {
        playSfxCapture();
      } else {
        playSfxMove();
      }

      // 5. Narrate the move via TTS
      const narration = generateNarration(move.san, modelNameMakingMove, lang);
      setMessages(prev => [...prev, { id: Math.random().toString(), sender: "SYSTEM VERDICT", text: narration.text, team: "system" }]);
      
      if (gameSpeed !== "instant") {
        await speakLines([{ text: narration.text, lang: narration.lang, modelName: modelNameMakingMove }], lang, volume, gameSpeed);
      }

      // Checkmate/GameOver Celebration & Auto-Restart Sequence
      if (newGame.isGameOver()) {
        const celebratingTeamModels: string[] = [];
        newModels.forEach((mod: string, sq: string) => {
          const piece = newGame.get(sq as any);
          if (piece && piece.color === turnColor) {
            celebratingTeamModels.push(mod);
          }
        });
        
        // Let the team models debate/celebrate their majestic win
        const congratsPhrases = getCelebrationPhrases(turnColor, celebratingTeamModels, lang);
        const maxCongrats = gameSpeed === "instant" ? 1 : gameSpeed === "turbo" ? 1 : gameSpeed === "fast" ? 2 : congratsPhrases.length;
        const slicedCongrats = congratsPhrases.slice(0, maxCongrats);

        for (const c of slicedCongrats) {
          setActiveThoughts(c.sender);
          setMessages(prev => [...prev, { id: Math.random().toString(), sender: c.sender, text: c.text, team: turnColor }]);
          if (gameSpeed !== "instant") {
            await speakLines([{ text: c.text, lang: c.lang, modelName: c.sender }], lang, volume, gameSpeed);
            const speechDelay = gameSpeed === "turbo" ? 30 : gameSpeed === "fast" ? 60 : 150;
            await new Promise(r => setTimeout(r, speechDelay));
          } else {
            await new Promise(r => setTimeout(r, 15));
          }
        }
        setActiveThoughts(null);

        const systemText = newGame.isCheckmate() 
          ? `🏆 [SYSTEM]: MATCH OVER! ${turnColor === 'w' ? 'Yellow Team' : 'Blue Team'} scores an elite CHECKMATE with peak neural weights!` 
          : `🤝 [SYSTEM]: MATCH OVER! The battle ended in a DRAW/STALEMATE.`;
        
        setMessages(prev => [...prev, { id: Math.random().toString(), sender: "SYSTEM VERDICT", text: systemText, team: "system" }]);
        if (gameSpeed !== "instant") {
          await speakLines([{ text: systemText, lang: lang === 'mixed' ? 'en-US' : lang }], lang, volume, gameSpeed);
        }

        const countdownDelay = gameSpeed === "instant" ? 250 : gameSpeed === "turbo" ? 750 : gameSpeed === "fast" ? 1200 : 2500;
        const countdownText = `🔄 [SYSTEM]: Launching next match with a brand new HuggingFace battle roster in ${(countdownDelay / 1000).toFixed(1)} seconds...`;
        
        setMessages(prev => [...prev, { id: Math.random().toString(), sender: "SYSTEM VERDICT", text: countdownText, team: "system" }]);
        if (gameSpeed !== "instant") {
          await speakLines([{ text: `Initializing a new battle roster in ${(countdownDelay / 1000).toFixed(1)} seconds`, lang: lang === 'mixed' ? 'en-US' : lang }], lang, volume, gameSpeed);
        }
        
        await new Promise(r => setTimeout(r, countdownDelay));

        // Re-roll models and reset simulator parameters
        const freshModels = initializePieceModels();
        setPieceModels(freshModels);
        setGame(new Chess());
        setLastMove(null);
        setMessages([]);
        setTurnCounter(prev => prev + 1);
        return;
      }
      
      // Post move pause
      const postMoveDelay = gameSpeed === "instant" ? 100 : gameSpeed === "turbo" ? 450 : gameSpeed === "fast" ? 1000 : 2500;
      await new Promise(r => setTimeout(r, postMoveDelay));
      
      setTurnCounter(prev => prev + 1);
    };

    runTurn();

  }, [phase, turnCounter]); // Dependencies that restart the loop trigger

  if (phase === "INIT") {
    return (
      <div className="h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-8 font-sans">
        <div className="max-w-2xl w-full border border-[#222] bg-[#0a0a0a] p-8">
          <h1 className="text-[48px] tracking-[-2px] leading-none font-black uppercase mb-8">Neural Boot</h1>
          <div className="space-y-2 mb-12 text-xs uppercase tracking-widest opacity-60">
            {bootLog.map((log, i) => (
              <div key={i} className="">{">"} {log}</div>
            ))}
            <div className="animate-pulse">_</div>
          </div>
          <GpuStats />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#050505] text-white font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 flex items-center px-6 border-b border-[#111] justify-between shrink-0">
        <div className="flex items-baseline gap-4">
          <h1 className="text-[24px] md:text-[48px] tracking-[-2px] leading-none font-black uppercase text-white">Neural Chess</h1>
          <span className="text-[10px] tracking-[4px] opacity-40 uppercase hidden sm:block">HuggingFace Arena</span>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <GpuStats />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-grow flex flex-col lg:flex-row p-6 gap-6 overflow-hidden relative">
        
        {phase === "CONFIG" && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0a0a0a] border border-[#333] p-6 max-w-xl w-full flex flex-col gap-6 shadow-2xl">
              <div className="text-center">
                <h2 className="text-3xl font-black uppercase tracking-tighter text-white">Simulation Config</h2>
                <p className="text-[10px] uppercase tracking-widest text-[#555] mt-1 font-mono">Assigned HuggingFace neural clients</p>
              </div>

              {/* Assignments comparison */}
              <div className="grid grid-cols-2 gap-4 text-[10px] font-mono uppercase bg-[#111] p-4 border border-[#222]">
                <div>
                  <h3 className="text-[#eab308] border-b border-[#222] pb-1 mb-2 font-black">♔ Yellow Team Models</h3>
                  <div className="space-y-1 opacity-85">
                    <div className="truncate"><span className="text-white/60">King:</span> {pieceModels.get('e1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Queen:</span> {pieceModels.get('d1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Rook:</span> {pieceModels.get('a1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Bishop:</span> {pieceModels.get('c1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Knight:</span> {pieceModels.get('b1')?.split('/').pop()}</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[#3b82f6] border-b border-[#222] pb-1 mb-2 font-black">♚ Blue Team Models</h3>
                  <div className="space-y-1 opacity-85">
                    <div className="truncate"><span className="text-white/60">King:</span> {pieceModels.get('e8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Queen:</span> {pieceModels.get('d8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Rook:</span> {pieceModels.get('a8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Bishop:</span> {pieceModels.get('c8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/60">Knight:</span> {pieceModels.get('b8')?.split('/').pop()}</div>
                  </div>
                </div>
              </div>

              <div className="bg-[#111] border border-[#222]">
                <AudioSettings 
                  lang={lang} setLang={setLang}
                  volume={volume} setVolume={setVolume}
                  musicEnabled={musicEnabled} setMusicEnabled={setMusicEnabled}
                  speed={gameSpeed} setSpeed={setGameSpeed}
                />
              </div>

              <div className="flex gap-4 mt-2">
                <button 
                  onClick={() => setPieceModels(initializePieceModels())}
                  className="flex-1 bg-[#1a1a1a] border border-[#333] text-white font-bold uppercase text-[10px] py-3 tracking-widest hover:bg-[#222] transition-colors"
                >
                  🎲 Shuffle Models
                </button>
                <button 
                  onClick={() => setPhase("PLAYING")}
                  className="flex-1 bg-[#eab308] text-black font-black uppercase text-[10px] py-3 tracking-widest hover:bg-[#facc15] transition-colors"
                >
                  ▶ Start Match
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Left Column (or center if stacked): Board */}
        <div className="flex flex-col gap-4 justify-center items-center lg:items-start shrink-0">
          <ChessBoard 
            game={game}
            pieceModels={pieceModels}
            lastMove={lastMove}
            activeThoughts={activeThoughts}
          />
          <div className="bg-[#111] p-4 flex justify-between items-center w-full mt-2">
            <div className="flex gap-4 items-center">
              <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse"></div>
              <span className="text-xs uppercase tracking-widest font-bold">Live Narration: {lang.toUpperCase()}</span>
            </div>
            {messages.length > 0 && messages[messages.length - 1].team === 'system' && (
              <div className="text-xs opacity-60 italic max-w-xs truncate hidden sm:block">
                "{messages[messages.length - 1].text}"
              </div>
            )}
          </div>
          {phase === "ENDED" && (
            <div className="mt-2 w-full p-6 bg-[#0a0a0a] border border-[#222] text-center">
              <h2 className="text-xl font-bold mb-2 uppercase tracking-widest">{game.isCheckmate() ? "Checkmate" : "Draw"}</h2>
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-[#eab308] text-black font-bold uppercase text-[10px] tracking-widest"
                >
                Restart Simulation
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Chat & Settings */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden">
          <div className="text-[10px] uppercase tracking-widest opacity-40 mb-2 shrink-0">
            Team Deliberation: {game.turn() === 'w' ? 'White' : 'Black'}
          </div>
          <div className="flex-grow flex flex-col min-h-0 bg-[#0a0a0a] border border-[#222]">
             <ChatBox messages={messages} />
          </div>
          
          <div className="mt-4 shrink-0">
             <AudioSettings 
              lang={lang} setLang={setLang}
              volume={volume} setVolume={setVolume}
              musicEnabled={musicEnabled} setMusicEnabled={setMusicEnabled}
              speed={gameSpeed} setSpeed={setGameSpeed}
             />
          </div>
        </div>

      </main>

      <footer className="h-10 bg-[#eab308] text-black flex items-center px-6 justify-between shrink-0">
        <div className="text-[10px] font-black uppercase tracking-tighter truncate">Current Phase: {phase}</div>
        <div className="text-[10px] font-black uppercase tracking-tighter truncate md:hidden lg:block ml-4">Tournament: HuggingFace LLM Masters</div>
      </footer>
    </div>
  );
}

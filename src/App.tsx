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
      <div className="min-h-screen bg-[#030303] text-white flex flex-col items-center justify-center p-4 sm:p-8 font-sans">
        <div className="max-w-2xl w-full border border-white/10 bg-[#070709] p-6 sm:p-10 relative overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.8)]">
          {/* Cyberpunk corner bracket styling */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#eab308]"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#eab308]"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#eab308]"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#eab308]"></div>
          
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2.5 h-2.5 bg-[#eab308] animate-ping rounded-full"></div>
            <h1 className="text-3xl sm:text-5xl tracking-[-2px] leading-none font-display font-black uppercase text-white">Neural Boot</h1>
          </div>
          
          <div className="space-y-2 mb-10 text-[9px] sm:text-[11px] font-mono uppercase tracking-widest opacity-60 bg-black/40 p-4 border border-white/5">
            {bootLog.map((log, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-[#eab308] font-bold">&gt;&gt;</span> 
                <span>{log}</span>
              </div>
            ))}
            <div className="animate-pulse text-[#eab308]">_ TYPE: STANDBY</div>
          </div>
          <GpuStats />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen lg:h-screen bg-[#030303] text-white font-sans overflow-x-hidden overflow-y-auto lg:overflow-hidden select-none">
      {/* Header */}
      <header className="h-16 flex items-center px-4 sm:px-6 border-b border-white/10 justify-between shrink-0 bg-[#070709] relative shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Glow Top Accent */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-amber-500/20 via-[#eab308] to-blue-500/25"></div>
        
        <div className="flex items-baseline gap-2 sm:gap-4">
          <h1 className="text-2xl sm:text-4xl tracking-[-2px] leading-none font-display font-black uppercase text-white">Neural Chess</h1>
          <span className="text-[8px] sm:text-[10px] tracking-[4px] opacity-40 uppercase font-mono hidden xs:block">HuggingFace Arena</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-6">
          <GpuStats />
        </div>
      </header>

      {/* Main content with adaptive column stack */}
      <main className="flex-grow flex flex-col lg:flex-row p-4 sm:p-6 gap-6 overflow-y-auto lg:overflow-hidden relative min-h-0 justify-center items-stretch max-w-[1920px] mx-auto w-full">
        
        {phase === "CONFIG" && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="bg-[#070709] border border-white/10 p-6 sm:p-8 max-w-xl w-full flex flex-col gap-6 shadow-2xl relative">
              <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#eab308]"></div>
              <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#eab308]"></div>
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#eab308]"></div>
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#eab308]"></div>

              <div className="text-center">
                <h2 className="text-3xl font-display font-black uppercase tracking-tighter text-white">Simulation Config</h2>
                <p className="text-[9px] uppercase tracking-widest text-amber-500 font-mono mt-1">Assigned HuggingFace neural clients</p>
              </div>

              {/* Assignments comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[9px] sm:text-[10px] font-mono uppercase bg-[#0b0b0d] p-4 border border-white/5 shadow-inner">
                <div>
                  <h3 className="text-[#eab308] border-b border-white/10 pb-1 mb-2 font-black tracking-wider flex items-center gap-1.5">
                    <span>♔</span> Yellow Team Models
                  </h3>
                  <div className="space-y-1.5 opacity-85">
                    <div className="truncate"><span className="text-white/40 font-semibold">King:</span> {pieceModels.get('e1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Queen:</span> {pieceModels.get('d1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Rook:</span> {pieceModels.get('a1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Bishop:</span> {pieceModels.get('c1')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Knight:</span> {pieceModels.get('b1')?.split('/').pop()}</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-[#3b82f6] border-b border-white/10 pb-1 mb-2 font-black tracking-wider flex items-center gap-1.5">
                    <span>♚</span> Blue Team Models
                  </h3>
                  <div className="space-y-1.5 opacity-85">
                    <div className="truncate"><span className="text-white/40 font-semibold">King:</span> {pieceModels.get('e8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Queen:</span> {pieceModels.get('d8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Rook:</span> {pieceModels.get('a8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Bishop:</span> {pieceModels.get('c8')?.split('/').pop()}</div>
                    <div className="truncate"><span className="text-white/40 font-semibold">Knight:</span> {pieceModels.get('b8')?.split('/').pop()}</div>
                  </div>
                </div>
              </div>

              <div>
                <AudioSettings 
                  lang={lang} setLang={setLang}
                  volume={volume} setVolume={setVolume}
                  musicEnabled={musicEnabled} setMusicEnabled={setMusicEnabled}
                  speed={gameSpeed} setSpeed={setGameSpeed}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <button 
                  onClick={() => setPieceModels(initializePieceModels())}
                  className="bg-[#111] border border-white/10 hover:border-white/20 text-white font-bold uppercase text-[10px] py-3.5 tracking-widest hover:bg-neutral-800 transition-all cursor-pointer font-mono"
                >
                  🎲 Shuffle Models
                </button>
                <button 
                  onClick={() => setPhase("PLAYING")}
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black uppercase text-[10px] py-3.5 tracking-widest hover:brightness-110 transition-all cursor-pointer shadow-[0_0_20px_rgba(234,179,8,0.3)] font-mono"
                >
                  ▶ Start Match
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Left Column: Adaptive Chess Board Container */}
        <div className="flex flex-col gap-4 justify-center items-center lg:items-stretch w-full max-w-[290px] xs:max-w-[340px] sm:max-w-[420px] md:max-w-[500px] lg:max-w-[450px] xl:max-w-[560px] 2xl:max-w-[680px] shrink-0 mx-auto lg:mx-0">
          <ChessBoard 
            game={game}
            pieceModels={pieceModels}
            lastMove={lastMove}
            activeThoughts={activeThoughts}
          />

          {/* Underboard Live Feed and System Logs */}
          <div className="bg-[#0b0b0d] border border-white/5 p-4 flex justify-between items-center w-full mt-1 font-mono">
            <div className="flex gap-3 items-center">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
              </span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-white/80">LIVE FEED: {lang.toUpperCase()}</span>
            </div>
            {messages.length > 0 && messages[messages.length - 1].team === 'system' && (
              <div className="text-[10px] text-amber-500 font-semibold italic max-w-[60%] truncate hidden sm:block">
                "{messages[messages.length - 1].text}"
              </div>
            )}
          </div>

          {phase === "ENDED" && (
            <div className="mt-2 w-full p-6 bg-[#070709] border border-red-500/30 text-center relative shadow-[0_0_30px_rgba(239,68,68,0.15)] animate-bounce">
              <h2 className="text-2xl font-display font-black mb-3 uppercase tracking-widest text-red-500">
                {game.isCheckmate() ? "🏆 Elite Checkmate" : "🤝 DRAW / STALEMATE"}
              </h2>
              <button 
                onClick={() => window.location.reload()}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] tracking-widest transition-all cursor-pointer font-mono"
              >
                Restart Simulation Core
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Chat Dialog Box & Settings Section */}
        <div className="flex-grow flex flex-col min-w-0 w-full lg:w-auto h-[450px] lg:h-auto mt-6 lg:mt-0 font-mono">
          <div className="text-[9px] uppercase tracking-widest text-[#eab308] mb-2 shrink-0 font-bold flex items-center justify-between">
            <span>📡 ACTIVE TELEPATHY CHANNEL: {game.turn() === 'w' ? 'WHITE TEAM' : 'BLACK TEAM'}</span>
            <span className="opacity-40">AUTO-LOGS</span>
          </div>
          
          <div className="flex-grow flex flex-col min-h-0 bg-[#070709] border border-white/5 relative shadow-inner">
             {/* Cyber corners inside chat */}
             <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/10"></div>
             <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/10"></div>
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

      {/* Cyberpunk Footer bar */}
      <footer className="h-10 bg-[#eab308] text-black flex items-center px-4 sm:px-6 justify-between shrink-0 font-mono shadow-[0_-4px_30px_rgba(0,0,0,0.4)]">
        <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider truncate flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-black animate-pulse rounded-full"></span>
          <span>Core status: {phase}</span>
        </div>
        <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider truncate hidden md:block">
          🏆 Simulation Arena: HuggingFace LLM Grandmasters Tournament
        </div>
      </footer>
    </div>
  );
}

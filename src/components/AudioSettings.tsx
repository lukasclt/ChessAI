import { LANGUAGES } from "@/src/lib/audio";
import { Volume2, Gauge } from "lucide-react";
import { cn } from "@/src/lib/utils";

export function AudioSettings({
  lang,
  setLang,
  volume,
  setVolume,
  musicEnabled,
  setMusicEnabled,
  speed,
  setSpeed
}: {
  lang: string, 
  setLang: (l: string) => void,
  volume: number,
  setVolume: (v: number) => void,
  musicEnabled: boolean,
  setMusicEnabled: (e: boolean) => void,
  speed: "normal" | "fast" | "turbo" | "instant",
  setSpeed: (s: "normal" | "fast" | "turbo" | "instant") => void
}) {
  const speedOptions = [
    { value: "normal" as const, label: "🐢 Lento" },
    { value: "fast" as const, label: "⚡ Rápido" },
    { value: "turbo" as const, label: "🚀 Turbo" },
    { value: "instant" as const, label: "🤖 Instante" }
  ];

  return (
    <div className="bg-[#111] p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center mb-0">
        <span className="text-[10px] uppercase font-bold tracking-tighter text-white">Simulation Setup & Audio</span>
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[120px]">
          <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value)}
            className="w-full bg-[#050505] border border-[#222] text-[10px] uppercase text-white px-3 py-2 cursor-pointer outline-none"
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </div>
        
        <div className="flex-1 min-w-[120px] flex items-center gap-2">
           <Volume2 className="w-3 h-3 text-[#555]" />
           <input 
              type="range" min="0" max="1" step="0.01" 
              value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-white" 
            />
        </div>

        <button 
          onClick={() => setMusicEnabled(!musicEnabled)}
          className={cn(
            "text-[10px] uppercase px-4 py-2 font-bold transition-colors whitespace-nowrap",
            musicEnabled ? "bg-[#eab308] text-black" : "bg-[#050505] border border-[#222] text-white"
          )}
        >
          {musicEnabled ? "Music: ON" : "Music: OFF"}
        </button>
      </div>

      <div className="border-t border-[#222] pt-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-2 select-none text-[9px] uppercase tracking-wider text-gray-400 font-mono">
          <Gauge className="w-3 h-3" />
          <span>Velocidade de Processamento (Simulation Speed)</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {speedOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSpeed(opt.value)}
              className={cn(
                "text-[10px] uppercase py-2 px-1 font-bold tracking-tighter border transition-all duration-150 cursor-pointer text-center",
                speed === opt.value 
                  ? "bg-[#eab308] border-[#eab308] text-black" 
                  : "bg-[#050505] border-[#222] text-white hover:bg-[#151515]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

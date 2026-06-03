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
    <div className="bg-[#0b0b0d] p-4 flex flex-col gap-4 border border-[#222] shadow-inner select-none font-mono">
      <div className="flex justify-between items-center pb-2 border-b border-white/5">
        <span className="text-[10px] uppercase font-black tracking-widest text-[#eab308]">System Control Nodes</span>
        <span className="text-[8px] text-white/40 uppercase">V3.5 ENGINE</span>
      </div>

      {/* Responsive Input Control Cluster */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
        {/* Language selector node */}
        <div className="flex flex-col gap-1">
          <span className="text-[8px] text-white/50 uppercase tracking-wider">Voice Language</span>
          <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value)}
            className="w-full bg-[#050507] border border-[#333] text-[10px] uppercase text-white px-3 py-2 cursor-pointer outline-none hover:border-amber-500/50 transition-colors"
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </div>
        
        {/* Master volume gauge */}
        <div className="flex flex-col gap-1">
           <span className="text-[8px] text-white/50 uppercase tracking-wider flex items-center gap-1">
             <Volume2 className="w-2.5 h-2.5" /> Vol: {Math.round(volume * 100)}%
           </span>
           <div className="h-9 flex items-center bg-[#050507] border border-[#333] px-3">
             <input 
                type="range" min="0" max="1" step="0.01" 
                value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full h-1 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#eab308]" 
              />
           </div>
        </div>

        {/* Ambient music trigger */}
        <div className="flex flex-col gap-1 h-full justify-end">
          <span className="text-[8px] text-white/50 uppercase tracking-wider sm:block hidden">&nbsp;</span>
          <button 
            onClick={() => setMusicEnabled(!musicEnabled)}
            className={cn(
              "text-[10px] uppercase py-2 px-3 font-semibold border transition-all duration-300 w-full text-center cursor-pointer h-9 flex items-center justify-center",
              musicEnabled 
                ? "bg-gradient-to-r from-amber-500 to-yellow-400 border-amber-500 text-black font-bold shadow-[0_0_10px_rgba(234,179,8,0.2)]" 
                : "bg-[#050507] border-[#333] text-white hover:bg-neutral-900"
            )}
          >
            🎵 MUSIC {musicEnabled ? "ONLINE" : "STANDBY"}
          </button>
        </div>
      </div>

      <div className="border-t border-white/5 pt-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-2 select-none text-[8px] sm:text-[9px] uppercase tracking-wider text-gray-400 font-mono">
          <Gauge className="w-3 h-3 text-[#eab308]" />
          <span>PROMOTION & ACTION DISPATCH VELOCITY</span>
        </div>
        <div className="grid grid-cols-2 xs:grid-cols-4 gap-2">
          {speedOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSpeed(opt.value)}
              className={cn(
                "text-[10px] uppercase py-2 px-1 font-bold tracking-tighter border transition-all duration-150 cursor-pointer text-center",
                speed === opt.value 
                  ? "bg-[#eab308] border-[#eab308] text-black shadow-[0_0_8px_rgba(234,179,8,0.2)]" 
                  : "bg-[#050507] border-[#333] text-white hover:bg-neutral-800"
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


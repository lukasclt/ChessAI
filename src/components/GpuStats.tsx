import { useEffect, useState } from "react";

export function GpuStats() {
  const [stats, setStats] = useState({
    memory: "22000",
    temp: "68"
  });

  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate fluctuation
      const baseMem = Math.floor(21000 + Math.random() * 2000);
      const baseTemp = 65 + Math.floor(Math.random() * 10);

      setStats({
        memory: `${baseMem}`,
        temp: `${baseTemp}`,
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const memPercent = (parseInt(stats.memory) / 24576) * 100;

  return (
    <div className="flex items-center gap-4 sm:gap-6 md:gap-8 shrink-0">
      <div className="hidden md:flex border-l border-[#222] pl-4 sm:pl-5 flex-col shrink-0">
        <div className="text-[8px] sm:text-[10px] opacity-50 uppercase mb-1">GPU VRAM Usage</div>
        <div className="h-1 bg-[#1a1a1a] w-20 sm:w-32 relative">
          <div className="h-full bg-[#eab308] transition-all duration-1000" style={{ width: `${memPercent}%` }}></div>
        </div>
        <div className="text-[8px] sm:text-[10px] mt-1 whitespace-nowrap">{(parseInt(stats.memory)/1024).toFixed(1)} GB / 24 GB</div>
      </div>
      <div className="border-l border-[#222] pl-4 sm:pl-5 flex-col shrink-0">
        <div className="text-[8px] sm:text-[10px] opacity-50 uppercase">Temperature</div>
        <div className="text-sm sm:text-lg font-mono">{stats.temp}°C</div>
      </div>
      <div className="border-l border-[#222] pl-4 sm:pl-5 flex-col shrink-0">
        <div className="text-[8px] sm:text-[10px] opacity-50 uppercase">Active Models</div>
        <div className="text-sm sm:text-lg font-mono">32/32</div>
      </div>
    </div>
  );
}

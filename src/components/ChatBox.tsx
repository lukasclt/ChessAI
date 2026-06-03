import { useEffect, useRef } from "react";
import { ChatMessage } from "@/src/lib/types";
import { cn } from "@/src/lib/utils";

export function ChatBox({ messages }: { messages: ChatMessage[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto custom-scrollbar">
      {messages.length === 0 && <div className="p-4 text-xs opacity-50 uppercase tracking-widest italic">Waiting for deliberation...</div>}
      {messages.map((msg) => {
        const isSystem = msg.team === 'system';
        return (
          <div key={msg.id} className="border-b border-[#111] p-3 text-xs leading-relaxed animate-in fade-in duration-300">
            {isSystem ? (
              <span className="opacity-50 italic text-[10px] uppercase">[{msg.text}]</span>
            ) : (
              <>
                <span className={cn(
                  "font-bold mr-2 uppercase",
                  msg.team === 'w' ? "text-[#eab308]" : "text-[#3b82f6]"
                )}>
                  {msg.sender.split('/')[1] || msg.sender.split('-')[0] || msg.sender}:
                </span>
                <span className="opacity-90">{msg.text}</span>
              </>
            )}
           </div>
        );
      })}
    </div>
  );
}

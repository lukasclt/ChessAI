export type GamePhase = "INIT" | "CONFIG" | "PLAYING" | "ENDED";
export type ChatMessage = {
  id: string;
  sender: string; // The model name
  team: string; // white or black
  text: string;
  lang?: string;
};


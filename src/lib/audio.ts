// Dynamic Web Audio API NES Synth & Sound FX Engine

export const LANGUAGES = [
  { code: "pt-BR", label: "Português (Brasil)" },
  { code: "en-US", label: "English (US)" },
  { code: "es-ES", label: "Español" },
  { code: "ja-JP", label: "日本語 (Japanese)" },
  { code: "mixed", label: "Mixed (Caótico)" }
];

let audioCtx: AudioContext | null = null;
let currentVolume = 0.8;
let musicPlaying = false;
let sequencerTimer: any = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Retro NES sequencer notes (classic minor key tension)
const SCALE = [110, 130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00];

export function setupMusic() {
  // Implicitly initialized via audio context
}

export function playMusic() {
  if (musicPlaying) return;
  const ctx = getAudioContext();
  musicPlaying = true;
  
  let step = 0;
  
  // Custom 8-bit sequencer loop
  sequencerTimer = setInterval(() => {
    if (!musicPlaying) return;
    try {
      const time = ctx.currentTime;
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, time);
      
      // Dynamic accents
      const volMultiplier = step % 4 === 0 ? 0.08 : 0.04;
      gainNode.gain.linearRampToValueAtTime(currentVolume * volMultiplier, time + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
      
      const osc = ctx.createOscillator();
      // Retro pulse square wave!
      osc.type = "square"; 
      
      // Infinite variations based on step indices
      const scaleIndex = (step * 3 + (step % 5)) % SCALE.length;
      let freq = SCALE[scaleIndex];
      
      // Team-based key adjustments
      osc.frequency.setValueAtTime(freq, time);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.25);
      
      // Triangle sub-bass on every beat
      if (step % 2 === 0) {
        const bassGain = ctx.createGain();
        bassGain.gain.setValueAtTime(0, time);
        bassGain.gain.linearRampToValueAtTime(currentVolume * 0.12, time + 0.01);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);
        
        const bassOsc = ctx.createOscillator();
        bassOsc.type = "triangle";
        bassOsc.frequency.setValueAtTime(freq / 2, time);
        
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start(time);
        bassOsc.stop(time + 0.4);
      }

      // High speed retro noise / snare drum simulation
      if (step % 4 === 2) {
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(currentVolume * 0.03, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

        const noiseOsc = ctx.createOscillator();
        noiseOsc.type = "sawtooth";
        noiseOsc.frequency.setValueAtTime(Math.random() * 800 + 100, time);

        noiseOsc.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseOsc.start(time);
        noiseOsc.stop(time + 0.08);
      }
      
      step = (step + 1) % 16;
    } catch (e) {
      console.warn("NES Synth playback error:", e);
    }
  }, 180); // Classic 8-bit tempo
}

export function pauseMusic() {
  musicPlaying = false;
  if (sequencerTimer) {
    clearInterval(sequencerTimer);
    sequencerTimer = null;
  }
}

export function setMusicVolume(vol: number) {
  currentVolume = vol;
}

// Retro NES Sound Effects
export function playSfxMove() {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    osc.type = "square";
    // Quick sweep up
    osc.frequency.setValueAtTime(300, time);
    osc.frequency.exponentialRampToValueAtTime(1200, time + 0.12);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(currentVolume * 0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.15);
  } catch(e) {
    console.warn("SFX error:", e);
  }
}

export function playSfxCapture() {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;
    
    // Low noise crush explosion
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, time);
    osc.frequency.linearRampToValueAtTime(30, time + 0.3);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(currentVolume * 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.35);

    // High crunchy noise accent
    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(800, time);
    osc2.frequency.linearRampToValueAtTime(100, time + 0.15);
    
    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(currentVolume * 0.15, time);
    gain2.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(time);
    osc2.stop(time + 0.2);
  } catch(e) {
    console.warn("SFX error:", e);
  }
}

export function playSfxCheck() {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;
    
    // Double high warning beeps
    const playBeep = (delay: number) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(880, time + delay);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(currentVolume * 0.2, time + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, time + delay + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time + delay);
      osc.stop(time + delay + 0.12);
    };

    playBeep(0);
    playBeep(0.12);
  } catch(e) {
    console.warn("SFX error:", e);
  }
}

export function playSfxVictory() {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;
    
    // NES Arpeggio Victory Fanfare
    const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, time + idx * 0.12);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(currentVolume * 0.15, time + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.12 + 0.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time + idx * 0.12);
      osc.stop(time + idx * 0.12 + 0.22);
    });
  } catch(e) {
    console.warn("SFX error:", e);
  }
}

// LANGUAGES already exported above

export async function speakLines(
  lines: {text: string, voicePitch?: number, lang?: string, modelName?: string}[], 
  defaultLang: string, 
  volume: number, 
  gameSpeed?: string,
  onStartLine?: (idx: number) => void
): Promise<void> {
  return new Promise((resolve) => {
    let currentIdx = 0;
    
    if (!window.speechSynthesis) {
      setTimeout(resolve, 1000);
      return;
    }

    const loadVoices = (targetLang: string) => {
      let voices = window.speechSynthesis.getVoices();
      let bestVoices = voices.filter(v => v.lang.startsWith(targetLang) || v.lang.startsWith(targetLang.split('-')[0]));
      if (bestVoices.length === 0) bestVoices = voices; 
      return bestVoices;
    };

    const nextLine = () => {
      if (currentIdx >= lines.length) {
        resolve();
         return;
      }
      
      onStartLine?.(currentIdx);
      const utteranceLang = lines[currentIdx].lang || defaultLang;
      const utterance = new SpeechSynthesisUtterance(lines[currentIdx].text);
      utterance.lang = utteranceLang;
      utterance.volume = volume;

      let pitch = 1.0;
      let rate = 1.1;
      let selectedVoice: SpeechSynthesisVoice | null = null;

      if (lines[currentIdx].modelName) {
        const name = lines[currentIdx].modelName!;
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
          hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        hash = Math.abs(hash);

        // Human conversational speech rates (1.35x to 1.65x speed for ultra-rapid and responsive debate)
        rate = 1.35 + (hash % 4) * 0.08;

        const voices = loadVoices(utteranceLang);
        
        // Filter voices for male/female cues if present
        const femaleKeywords = ["maria", "ana", "helena", "zira", "hazel", "susan", "elsa", "catherine", "haruka", "nanami", "kyoko", "tracy", "tessa", "joana", "luciana", "sandy", "linda", "rita", "heather", "laura", "sara", "rebecca", "stella", "female", "mulher", "femenino", "feminina", "amalia", "paula", "claudia", "monica", "gabriela", "ziri", "samantha", "victoria", "karen", "moira", "fiona", "tessa", "veena", "sin-ji"];
        const maleKeywords = ["david", "daniel", "james", "richard", "guy", "george", "ravi", "male", "homem", "masculino", "antonio", "felipe", "carlos", "roberto", "jose", "manuel", "miguel", "paul", "mark", "steve", "tom", "harry", "brian", "microsoft daniel", "alex", "fred", "oliver"];

        const isFemale = (hash % 2) === 0;
        let matchingVoice: SpeechSynthesisVoice | null = null;

        if (isFemale) {
          matchingVoice = voices.find(v => femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))) || null;
          // High-pitched clear feminine response
          pitch = 1.25 + (hash % 4) * 0.08;
        } else {
          matchingVoice = voices.find(v => maleKeywords.some(kw => v.name.toLowerCase().includes(kw))) || null;
          // Deep-pitched warm masculine response
          pitch = 0.78 + (hash % 3) * 0.08;
        }

        // Fallback if cue didn't yield a matched voice but there are voices available
        if (!matchingVoice && voices.length > 0) {
          matchingVoice = voices[hash % voices.length];
        }

        selectedVoice = matchingVoice;
      } else {
        const voices = loadVoices(utteranceLang);
        if (voices.length > 0) {
          selectedVoice = voices[0];
        }
      }

      // Add dynamic rate multiplier based on game speed selection
      let rateMultiplier = 1.0;
      if (gameSpeed === "fast") rateMultiplier = 1.45;
      if (gameSpeed === "turbo") rateMultiplier = 1.95;
      
      rate = rate * rateMultiplier;
      if (rate > 10) rate = 10; // Cap to maximum supported speed

      utterance.pitch = pitch;
      utterance.rate = rate;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => {
        currentIdx++;
        nextLine();
      };
      
      utterance.onerror = (e) => {
        console.warn("Speech error", e);
        currentIdx++;
        nextLine();
      };

      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        nextLine();
      };
    } else {
      nextLine();
    }
  });
}

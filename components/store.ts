import { create } from "zustand";
type City = {
  panel: string;
  sound: boolean;
  disco: boolean;
  secret: boolean;
  open: (panel: string) => void;
  toggle: () => void;
  unlock: () => void;
  party: () => void;
};
let audio: AudioContext | undefined;
export function beep(hz = 620) {
  if (!useCity.getState().sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.06, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.15);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.16);
}
export const useCity = create<City>((set) => ({
  panel: "",
  sound: false,
  disco: false,
  secret: false,
  open: (panel) => {
    set({ panel });
    if (panel) beep();
  },
  toggle: () => {
    set((s) => ({ sound: !s.sound }));
    beep(830);
  },
  unlock: () => {
    set({ secret: true, panel: "game-5" });
    beep(920);
  },
  party: () => {
    set((s) => ({ disco: !s.disco }));
    beep(400);
  },
}));

"use client";
import { Volume2, VolumeX, ArrowUpRight } from "lucide-react";
import { instagram } from "@/content/city";
import { useCity } from "./store";
export function Logo() {
  return (
    <a href="#home" className="logo" aria-label="CloudCity.ai home">
      <svg
        viewBox="0 0 62 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="6.3"
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M55 13A18 18 0 0 0 22 18a12 12 0 1 0-6 22h22" />
        <path d="M56 33a10.6 10.6 0 1 1-.6-13" />
      </svg>
      CloudCity<span>.</span>
      <em>ai</em>
    </a>
  );
}
export function Follow() {
  return (
    <a
      className="follow"
      href={instagram}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        aria-hidden
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.4" />
        <circle cx="17.8" cy="6.4" r=".45" />
      </svg>
      Follow on Instagram
      <ArrowUpRight size={17} strokeWidth={2.6} />
    </a>
  );
}
export function Sound() {
  const { sound, toggle } = useCity();
  return (
    <button
      type="button"
      className="sound"
      aria-label={sound ? "Mute sounds" : "Enable sounds"}
      aria-pressed={sound}
      onClick={toggle}
    >
      {sound ? <Volume2 /> : <VolumeX />}
      <span>Sound {sound ? "on" : "off"}</span>
    </button>
  );
}

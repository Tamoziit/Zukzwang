import { BotPreset } from "@/types";

export const BOTS: BotPreset[] = [
  {
    id: "groot",
    name: "Groot",
    image: require("@/assets/bots/groot.jpg"),
    elo: 100,
    movetime: 150,
    botLine: "I AM GROOT!",
  },
  {
    id: "captain-america",
    name: "Captain America",
    image: require("@/assets/bots/captain-america.jpg"),
    elo: 1350,
    movetime: 200,
    botLine: "I can do this ALL DAY....!",
  },
  {
    id: "iron-man",
    name: "Iron Man",
    image: require("@/assets/bots/iron-man.jpg"),
    elo: 1700,
    movetime: 300,
    botLine: "Genius, Billionaire, Playboy, Philanthropist!",
  },
  {
    id: "loki",
    name: "Loki",
    image: require("@/assets/bots/loki.jpg"),
    elo: 2100,
    movetime: 450,
    botLine: "This is my GLORIOUS PURPOSE....",
  },
  {
    id: "dr-doom",
    name: "Dr. Doom",
    image: require("@/assets/bots/dr-doom.jpg"),
    elo: 3100,
    movetime: 600,
    botLine: "Hell answers to Me! For I AM DOOM...!",
  },
  {
    id: "thor",
    name: "Rune King Thor",
    image: require("@/assets/bots/rune-king-thor.jpg"),
    elo: 3500,
    movetime: 600,
    botLine: "All Father's Strength & the Heart of the Greatest Warrior...",
  },
];
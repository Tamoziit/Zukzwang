import { ImageSource } from "expo-image";

export type AvatarOption = {
  id: string;
  label: string;
  source: ImageSource;
};

export const DEFAULT_AVATAR_ID = "spiderman";

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "spiderman", label: "Spider-Man", source: require("@/assets/bots/spiderman.jpg") },
  { id: "groot", label: "Groot", source: require("@/assets/bots/groot.jpg") },
  { id: "captain-america", label: "Cap", source: require("@/assets/bots/captain-america.jpg") },
  { id: "iron-man", label: "Iron Man", source: require("@/assets/bots/iron-man.jpg") },
  { id: "loki", label: "Loki", source: require("@/assets/bots/loki.jpg") },
  { id: "dr-doom", label: "Dr. Doom", source: require("@/assets/bots/dr-doom.jpg") },
  { id: "rune-king-thor", label: "Thor", source: require("@/assets/bots/rune-king-thor.jpg") },
  { id: "deadpool", label: "Deadpool", source: require("@/assets/bots/deadpool.jpg") },
  { id: "scarlett-witch", label: "Wanda", source: require("@/assets/bots/scarlett-witch.jpg") },
  { id: "wolverine", label: "Wolverine", source: require("@/assets/bots/wolverine.jpg") },
];

export const getAvatarSource = (avatarId: string): ImageSource => {
  return (
    AVATAR_OPTIONS.find((a) => a.id === avatarId)?.source ??
    AVATAR_OPTIONS[0].source
  );
};

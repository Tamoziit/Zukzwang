import { BOTS } from "@/bots/presets";
import { BotPreset } from "@/types";

export const getBotById = (id?: string | string[]): BotPreset => {
    const key = Array.isArray(id) ? id[0] : id;
    return BOTS.find((b) => b.id === key) ?? BOTS[0];
};

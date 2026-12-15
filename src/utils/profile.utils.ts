import { AVATAR_OPTIONS } from "@/constants/avatars";
import { ImageSource } from "expo-image";

export const getAvatarSource = (avatarId: string): ImageSource => {
    return (
        AVATAR_OPTIONS.find((a) => a.id === avatarId)?.source ??
        AVATAR_OPTIONS[0].source
    );
};

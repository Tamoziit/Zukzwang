import { ProfileContextValue, UserProfile } from "@/types";
import Storage from "expo-sqlite/kv-store";
import { createContext, ReactNode, useContext, useState } from "react";
import { DEFAULT_AVATAR_ID } from "../constants/avatars";

const PROFILE_STORAGE_KEY = "zukzwang.user_profile";

const DEFAULT_PROFILE: UserProfile = {
  username: "Player",
  avatarId: DEFAULT_AVATAR_ID,
  elo: 400,
};

const loadStoredProfile = (): UserProfile => {
  try {
    const raw = Storage.getItemSync(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;

    return {
      username: parsed.username?.trim() || DEFAULT_PROFILE.username,
      avatarId: parsed.avatarId || DEFAULT_PROFILE.avatarId,
      elo: typeof parsed.elo === "number" ? parsed.elo : DEFAULT_PROFILE.elo,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
};

const ProfileContext = createContext<ProfileContextValue>({
  profile: DEFAULT_PROFILE,
  updateProfile: () => {},
});

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile>(loadStoredProfile);

  const updateProfile = (next: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated: UserProfile = {
        username: next.username !== undefined ? next.username.trim() || DEFAULT_PROFILE.username : prev.username,
        avatarId: next.avatarId ?? prev.avatarId,
        elo: typeof next.elo === "number" ? next.elo : (prev.elo ?? DEFAULT_PROFILE.elo),
      };
      try {
        Storage.setItemSync(PROFILE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage write errors so UI state still updates cleanly
      }
      return updated;
    });
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);

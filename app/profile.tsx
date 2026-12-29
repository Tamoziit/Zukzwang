import BrutalButton from "@/components/BrutalButton";
import PressableAvatar from "@/components/profile/PressableAvatar";
import RecordsTab from "@/components/profile/RecordsTab";
import { AVATAR_OPTIONS } from "@/constants/avatars";
import { useProfile } from "@/context/ProfileContext";
import { getAvatarSource } from "@/utils/profile.utils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ProfileScreen = () => {
  const { profile, updateProfile } = useProfile();
  const [activeTab, setActiveTab] = useState<"profile" | "records">("profile");
  const [username, setUsername] = useState(profile.username);
  const [avatarId, setAvatarId] = useState(profile.avatarId);

  const handleSave = () => {
    updateProfile({ username, avatarId });
    router.back();
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <View className="brutal-header">
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-1.5 border-2 border-border-hard bg-surface-elevated px-2.5 py-1 active:translate-x-[1px] active:translate-y-[1px]"
        >
          <Ionicons name="arrow-back" size={14} color="#f5f0e8" />
          <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
            Back
          </Text>
        </Pressable>

        <Text className="font-serif text-lg uppercase tracking-[0.12em] text-ink">
          Profile
        </Text>

        <View className="w-16" />
      </View>

      <View className="flex-row border-b-2 border-border-hard bg-surface">
        {(
          [
            { key: "profile", label: "Profile" },
            { key: "records", label: "Records" },
          ] as const
        ).map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`flex-1 items-center py-2.5 ${
                isSelected ? "bg-chrome-400" : "bg-surface"
              }`}
            >
              <Text
                className={`font-sans-bold text-xs uppercase tracking-widest ${
                  isSelected ? "text-ink-dark" : "text-ink-dim"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeTab === "records" ? (
        <RecordsTab />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="flex-1"
        >
        <ScrollView
          className="flex-1 px-4"
          contentContainerStyle={{ paddingVertical: 20, gap: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Current Avatar Preview */}
          <View className="items-center gap-3">
            <View className="h-28 w-28 overflow-hidden rounded-full border-2 border-chrome-400 bg-surface">
              <Image
                source={getAvatarSource(avatarId)}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
              />
            </View>
            <Text className="font-serif text-2xl text-ink">
              {username.trim() || "Player"}
            </Text>
          </View>

          {/* Username Input */}
          <View className="gap-2">
            <Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
              Username
            </Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              placeholderTextColor="#767367"
              maxLength={24}
              autoCapitalize="words"
              autoCorrect={false}
              className="border-2 border-border-hard bg-surface px-4 py-3 font-sans-medium text-base text-ink"
            />
          </View>

          {/* Avatar Picker */}
          <View className="gap-3">
            <Text className="font-sans-bold text-xs uppercase tracking-widest text-abyss-300">
              Choose Avatar
            </Text>

            <View className="flex-row flex-wrap gap-3">
              {AVATAR_OPTIONS.map((avatar) => {
                const isSelected = avatar.id === avatarId;
                return (
                  <PressableAvatar
                    key={avatar.id}
                    avatar={avatar}
                    isSelected={isSelected}
                    setAvatarId={setAvatarId}
                  />
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View className="border-t-2 border-border bg-paper px-4 pb-4 pt-3">
          <BrutalButton
            label="SAVE PROFILE"
            variant="chrome"
            onPress={handleSave}
          />
        </View>
      </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

export default ProfileScreen;

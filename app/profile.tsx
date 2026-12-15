import BrutalButton from "@/components/BrutalButton";
import { AVATAR_OPTIONS, getAvatarSource } from "@/profile/avatars";
import { useProfile } from "@/profile/ProfileContext";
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
          className="flex-row items-center gap-2 border-2 border-border-hard bg-surface-elevated px-3 py-1.5 active:translate-x-[1px] active:translate-y-[1px]"
        >
          <Ionicons name="arrow-back" size={16} color="#f5f0e8" />
          <Text className="font-sans-bold text-xs uppercase tracking-wider text-ink">
            Back
          </Text>
        </Pressable>

        <Text className="font-serif text-xl uppercase tracking-[0.12em] text-ink">
          Profile
        </Text>

        <View className="w-16" />
      </View>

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
              {AVATAR_OPTIONS.map((item) => {
                const isSelected = item.id === avatarId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setAvatarId(item.id)}
                    className={`w-[30.5%] items-center gap-1.5 border-2 p-2 active:translate-x-[1px] active:translate-y-[1px] ${
                      isSelected
                        ? "border-chrome-400 bg-surface-elevated"
                        : "border-border-hard bg-surface"
                    }`}
                  >
                    <View
                      className={`aspect-square w-full overflow-hidden rounded-full border-2 ${
                        isSelected ? "border-chrome-400" : "border-border-hard"
                      }`}
                    >
                      <Image
                        source={item.source}
                        style={{ width: "100%", height: "100%" }}
                        contentFit="cover"
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      className={`font-sans-bold text-[11px] uppercase tracking-wider ${
                        isSelected ? "text-chrome-400" : "text-ink-dim"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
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
    </SafeAreaView>
  );
};

export default ProfileScreen;

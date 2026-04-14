import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Colors } from "../constants/Colors";
import { supabase } from "../lib/supabase";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Listen to Supabase auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isReady) return;

      if (event === "SIGNED_OUT" || !session) {
        router.replace("/");
        return;
      }

      if (session) {
        const userId = session.user.id;
        await AsyncStorage.setItem("@matrimony_user_id", userId);

        // Check if onboarding is complete
        const { data: profile } = await supabase
          .from("profiles")
          .select("name, gender, birthday")
          .eq("user_id", userId)
          .maybeSingle();

        const onboardingDone =
          profile?.name && profile?.gender && profile?.birthday;
        const inOnboarding = segments[1] === "onboarding";
        const inTabs = segments[0] === "(tabs)";

        if (!onboardingDone && !inOnboarding) {
          router.replace("/auth/onboarding");
        } else if (onboardingDone && !inTabs) {
          router.replace("/(tabs)");
        }
      }
    });

    // Initial session check on app start
    const initSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        const userId = session.user.id;
        await AsyncStorage.setItem("@matrimony_user_id", userId);

        const { data: profile } = await supabase
          .from("profiles")
          .select("name, gender, birthday")
          .eq("user_id", userId)
          .maybeSingle();

        const onboardingDone =
          profile?.name && profile?.gender && profile?.birthday;

        if (!onboardingDone) {
          router.replace("/auth/onboarding");
        } else {
          router.replace("/(tabs)");
        }
      }
      // No session → stay on welcome screen (index)
      setIsReady(true);
    };

    initSession();

    return () => subscription.unsubscribe();
  }, [isReady]);

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: Colors.surface,
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth/phone" />
        <Stack.Screen name="auth/email" />
        <Stack.Screen name="auth/google" />
        <Stack.Screen name="auth/onboarding" />
        <Stack.Screen name="user/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="settings" options={{ presentation: "modal" }} />
        <Stack.Screen name="profile-edit" options={{ presentation: "modal" }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

export default function GoogleAuthScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Listen for the OAuth redirect coming back into the app
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session) {
        const userId = session.user.id;
        await AsyncStorage.setItem("@matrimony_user_id", userId);

        const { data: profile } = await supabase
          .from("profiles")
          .select("name, gender, birthday")
          .eq("user_id", userId)
          .maybeSingle();

        const onboardingDone =
          profile?.name && profile?.gender && profile?.birthday;
        router.replace(onboardingDone ? "/(tabs)" : "/auth/onboarding");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");

    const redirectUrl = "matrimony://auth/callback";

    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (oauthError || !data?.url) {
      setIsLoading(false);
      setError(
        oauthError?.message ||
          "Google sign-in is not configured yet. Enable Google provider in Supabase Dashboard → Authentication → Providers → Google.",
      );
      return;
    }

    // Open the OAuth URL in an in-app browser
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

    if (result.type === "success" && result.url) {
      // Extract tokens from the redirect URL and set the session
      const url = new URL(result.url);
      const accessToken = url.searchParams.get("access_token");
      const refreshToken = url.searchParams.get("refresh_token");

      if (accessToken && refreshToken) {
        await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      }
    }

    setIsLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          disabled={isLoading}
        >
          <Ionicons name="arrow-back" size={28} color={Colors.onSurface} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.iconBg}>
          <Ionicons name="logo-google" size={40} color="#4285F4" />
        </View>

        <Text style={styles.title}>Continue with Google</Text>
        <Text style={styles.subtitle}>
          You'll be redirected to Google to sign in securely. We never see your
          Google password.
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons
              name="warning-outline"
              size={18}
              color="#ef4444"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          style={[styles.googleBtn, isLoading && styles.btnDisabled]}
          onPress={handleGoogleSignIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons
                name="logo-google"
                size={20}
                color="#fff"
                style={{ marginRight: 12 }}
              />
              <Text style={styles.googleBtnText}>Sign in with Google</Text>
            </>
          )}
        </Pressable>

        <Text style={styles.note}>
          Make sure Google is enabled in your Supabase project under{"\n"}
          Authentication → Providers → Google
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  backBtn: { alignSelf: "flex-start", padding: 4 },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 20,
    alignItems: "center",
  },
  iconBg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(66,133,244,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.55)",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    width: "100%",
  },
  errorText: { flex: 1, fontSize: 13, color: "#ef4444", lineHeight: 20 },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4285F4",
    height: 56,
    borderRadius: 999,
    width: "100%",
    marginBottom: 24,
  },
  btnDisabled: { opacity: 0.45 },
  googleBtnText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  note: {
    fontSize: 12,
    color: "rgba(0,0,0,0.35)",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 16,
  },
});

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

export default function EmailAuthScreen() {
  const router = useRouter();
  const [isSignIn, setIsSignIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // After sign-up, show email verification waiting state
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing Fields", "Please enter both email and password.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);

    if (isSignIn) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setIsLoading(false);
      if (error) {
        Alert.alert("Sign In Failed", error.message);
        return;
      }

      if (data.session) {
        const userId = data.session.user.id;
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
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      setIsLoading(false);
      if (error) {
        Alert.alert("Sign Up Failed", error.message);
        return;
      }

      if (data.session) {
        // Email confirmations disabled in Supabase — go straight to onboarding
        const userId = data.session.user.id;
        await AsyncStorage.setItem("@matrimony_user_id", userId);
        router.replace("/auth/onboarding");
      } else {
        // Email confirmation required
        setAwaitingVerification(true);
      }
    }
  };

  if (awaitingVerification) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.verifyContainer}>
          <View style={styles.verifyIconBg}>
            <Ionicons name="mail" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.verifyTitle}>Check your email</Text>
          <Text style={styles.verifySubtitle}>
            We sent a verification link to{"\n"}
            <Text style={styles.emailHighlight}>{email}</Text>
            {"\n\n"}Click the link in the email to verify your account, then
            come back and sign in.
          </Text>
          <Pressable
            style={styles.mainBtn}
            onPress={() => {
              setAwaitingVerification(false);
              setIsSignIn(true);
            }}
          >
            <Text style={styles.mainBtnText}>I've verified — Sign In</Text>
          </Pressable>
          <Pressable
            style={styles.resendBtn}
            onPress={async () => {
              await supabase.auth.resend({
                type: "signup",
                email: email.trim(),
              });
              Alert.alert("Resent", "Verification email resent.");
            }}
          >
            <Text style={styles.resendText}>Resend verification email</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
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
            <Text style={styles.title}>
              {isSignIn ? "Welcome back" : "Create account"}
            </Text>
            <Text style={styles.subtitle}>
              {isSignIn
                ? "Sign in to continue to Curator."
                : "Join Curator with your email address."}
            </Text>

            <Text style={styles.fieldLabel}>Email address</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="rgba(0,0,0,0.4)"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                editable={!isLoading}
                autoFocus
              />
            </View>

            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="rgba(0,0,0,0.4)"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={isSignIn ? "Your password" : "Min. 6 characters"}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                style={{ padding: 4 }}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="rgba(0,0,0,0.4)"
                />
              </Pressable>
            </View>

            <Pressable
              style={[styles.mainBtn, isLoading && styles.mainBtnDisabled]}
              onPress={handleAuth}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.mainBtnText}>
                  {isSignIn ? "Sign In" : "Create Account"}
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.toggleBtn}
              onPress={() => setIsSignIn((v) => !v)}
              disabled={isLoading}
            >
              <Text style={styles.toggleText}>
                {isSignIn
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <Text style={styles.toggleTextBold}>
                  {isSignIn ? "Sign Up" : "Sign In"}
                </Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  backBtn: { alignSelf: "flex-start", padding: 4 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 4 },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.55)",
    marginBottom: 32,
    lineHeight: 22,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 20,
    height: 56,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: Colors.onSurface, fontWeight: "500" },
  mainBtn: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  mainBtnDisabled: { opacity: 0.45 },
  mainBtnText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  toggleBtn: { alignSelf: "center", marginTop: 24, padding: 10 },
  toggleText: { fontSize: 14, color: "rgba(0,0,0,0.55)" },
  toggleTextBold: { color: Colors.secondary, fontWeight: "700" },
  // Verification screen
  verifyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  verifyIconBg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(170,0,28,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  verifyTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 16,
  },
  verifySubtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.55)",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 36,
  },
  emailHighlight: { fontWeight: "700", color: Colors.primary },
  resendBtn: { marginTop: 16, padding: 10 },
  resendText: { color: Colors.secondary, fontSize: 14, fontWeight: "600" },
});

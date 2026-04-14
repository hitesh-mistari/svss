import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

export default function PhoneAuthScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const otpRef = useRef<TextInput>(null);

  const handleSendCode = async () => {
    const trimmed = phone.trim();
    if (!trimmed || trimmed.length < 8) {
      Alert.alert(
        "Invalid Number",
        "Please enter a valid phone number with country code (e.g. +91 98765 43210).",
      );
      return;
    }
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: trimmed });
    setIsLoading(false);

    if (error) {
      if (
        error.message.toLowerCase().includes("sms") ||
        error.message.toLowerCase().includes("provider")
      ) {
        Alert.alert(
          "SMS Not Configured",
          "Please configure an SMS provider (Twilio/MessageBird) in your Supabase dashboard under Authentication → Providers → Phone.",
        );
      } else {
        Alert.alert("Failed to Send Code", error.message);
      }
      return;
    }
    setStep("OTP");
    setTimeout(() => otpRef.current?.focus(), 300);
  };

  const handleVerifyOtp = async () => {
    const trimmedOtp = otp.trim();
    if (trimmedOtp.length !== 6) {
      Alert.alert(
        "Invalid Code",
        "Please enter the 6-digit code sent to your phone.",
      );
      return;
    }
    setIsLoading(true);
    const {
      data: { session },
      error,
    } = await supabase.auth.verifyOtp({
      phone: phone.trim(),
      token: trimmedOtp,
      type: "sms",
    });
    setIsLoading(false);

    if (error) {
      Alert.alert("Verification Failed", error.message);
      return;
    }

    if (session) {
      const userId = session.user.id;
      await AsyncStorage.setItem("@matrimony_user_id", userId);

      // Check if profile/onboarding already done
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, gender, birthday")
        .eq("user_id", userId)
        .maybeSingle();

      const onboardingDone =
        profile?.name && profile?.gender && profile?.birthday;
      router.replace(onboardingDone ? "/(tabs)" : "/auth/onboarding");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => (step === "OTP" ? setStep("PHONE") : router.back())}
            style={styles.backBtn}
            disabled={isLoading}
          >
            <Ionicons name="arrow-back" size={28} color={Colors.onSurface} />
          </Pressable>
        </View>

        <View style={styles.content}>
          {step === "PHONE" ? (
            <>
              <Text style={styles.title}>What's your number?</Text>
              <Text style={styles.subtitle}>
                We'll send a one-time code to verify your number. Standard rates
                may apply.
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="call-outline"
                  size={20}
                  color="rgba(0,0,0,0.4)"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="+91 98765 43210"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  editable={!isLoading}
                  autoFocus
                />
              </View>
              <Pressable
                style={[
                  styles.mainBtn,
                  (!phone || isLoading) && styles.mainBtnDisabled,
                ]}
                onPress={handleSendCode}
                disabled={!phone || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.mainBtnText}>Send Code</Text>
                )}
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter the code</Text>
              <Text style={styles.subtitle}>
                We sent a 6-digit code to{"\n"}
                <Text style={styles.phoneHighlight}>{phone}</Text>
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="keypad-outline"
                  size={20}
                  color="rgba(0,0,0,0.4)"
                  style={styles.inputIcon}
                />
                <TextInput
                  ref={otpRef}
                  style={[styles.input, styles.otpInput]}
                  placeholder="• • • • • •"
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                  editable={!isLoading}
                  maxLength={6}
                />
              </View>
              <Pressable
                style={[
                  styles.mainBtn,
                  (otp.length !== 6 || isLoading) && styles.mainBtnDisabled,
                ]}
                onPress={handleVerifyOtp}
                disabled={otp.length !== 6 || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.mainBtnText}>Verify & Continue</Text>
                )}
              </Pressable>
              <Pressable
                style={styles.resendBtn}
                onPress={() => {
                  setOtp("");
                  handleSendCode();
                }}
                disabled={isLoading}
              >
                <Text style={styles.resendText}>
                  Didn't receive it? Resend code
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  backBtn: { alignSelf: "flex-start", padding: 4 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.55)",
    marginBottom: 36,
    lineHeight: 22,
  },
  phoneHighlight: { fontWeight: "700", color: Colors.primary },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 58,
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 17, color: Colors.onSurface, fontWeight: "600" },
  otpInput: { fontSize: 24, letterSpacing: 8, textAlign: "center" },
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
  resendBtn: { alignSelf: "center", marginTop: 24, padding: 10 },
  resendText: { color: Colors.secondary, fontSize: 14, fontWeight: "600" },
});

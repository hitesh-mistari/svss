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
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

const TOTAL_STEPS = 5;
const GENDER_OPTIONS = ["Man", "Woman", "Non-binary", "Prefer not to say"];
const LOOKING_FOR_OPTIONS = ["Men", "Women", "Everyone"];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  // Birthday as separate fields for clean UX
  const [dobDay, setDobDay] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobYear, setDobYear] = useState("");
  const [gender, setGender] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [location, setLocation] = useState("");

  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

  const getBirthdayDate = (): Date | null => {
    const d = parseInt(dobDay),
      m = parseInt(dobMonth),
      y = parseInt(dobYear);
    if (!d || !m || !y || y < 1900 || y > new Date().getFullYear()) return null;
    const date = new Date(y, m - 1, d);
    if (date.getMonth() !== m - 1) return null; // invalid day for month
    return date;
  };

  const getAge = (dob: Date) => {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const mo = today.getMonth() - dob.getMonth();
    if (mo < 0 || (mo === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  };

  const birthdayDate = getBirthdayDate();
  const age = birthdayDate ? getAge(birthdayDate) : null;
  const birthdayValid = birthdayDate !== null && age !== null && age >= 18;

  const canProceed = () => {
    if (step === 1) return name.trim().length >= 2;
    if (step === 2) return birthdayValid;
    if (step === 3) return gender !== "";
    if (step === 4) return lookingFor !== "";
    if (step === 5) return location.trim().length >= 2;
    return false;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
    else handleFinish();
  };

  const handleFinish = async () => {
    setIsSaving(true);
    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId) {
      Alert.alert("Session Error", "Session not found. Please sign in again.");
      router.replace("/");
      return;
    }

    const isoDate = birthdayDate!.toISOString().split("T")[0];

    const { error } = await supabase.from("profiles").upsert(
      {
        user_id: myId,
        name: name.trim(),
        birthday: isoDate,
        age: age!,
        gender,
        looking_for: lookingFor,
        location: location.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    await supabase
      .from("settings")
      .upsert(
        { user_id: myId },
        { onConflict: "user_id", ignoreDuplicates: true },
      );

    setIsSaving(false);

    if (error) {
      Alert.alert("Save Error", error.message);
      return;
    }
    router.replace("/(tabs)");
  };

  const progressPct = `${(step / TOTAL_STEPS) * 100}%`;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        {/* Progress */}
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: progressPct as any }]} />
        </View>

        <View style={styles.header}>
          {step > 1 && (
            <Pressable
              onPress={() => setStep((s) => s - 1)}
              style={styles.backBtn}
              disabled={isSaving}
            >
              <Ionicons name="arrow-back" size={26} color={Colors.onSurface} />
            </Pressable>
          )}
          <Text style={styles.stepLabel}>
            {step} / {TOTAL_STEPS}
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Step 1 — Name */}
          {step === 1 && (
            <>
              <Text style={styles.emoji}>👋</Text>
              <Text style={styles.stepTitle}>What's your name?</Text>
              <Text style={styles.stepSubtitle}>
                This is how you'll appear to others on Curator.
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Your first name"
                placeholderTextColor="rgba(0,0,0,0.3)"
                value={name}
                onChangeText={setName}
                autoFocus
                maxLength={30}
                returnKeyType="done"
              />
              <Text style={styles.hint}>
                Use your real name — it builds trust.
              </Text>
            </>
          )}

          {/* Step 2 — Birthday */}
          {step === 2 && (
            <>
              <Text style={styles.emoji}>🎂</Text>
              <Text style={styles.stepTitle}>When's your birthday?</Text>
              <Text style={styles.stepSubtitle}>
                You must be 18 or older. Your age will be shown on your profile.
              </Text>

              <View style={styles.dobRow}>
                <View style={[styles.dobField, { flex: 1 }]}>
                  <Text style={styles.dobLabel}>Day</Text>
                  <TextInput
                    style={styles.dobInput}
                    placeholder="DD"
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    keyboardType="number-pad"
                    maxLength={2}
                    value={dobDay}
                    onChangeText={(v) => {
                      setDobDay(v);
                      if (v.length === 2) monthRef.current?.focus();
                    }}
                    autoFocus
                  />
                </View>
                <View style={[styles.dobField, { flex: 1 }]}>
                  <Text style={styles.dobLabel}>Month</Text>
                  <TextInput
                    ref={monthRef}
                    style={styles.dobInput}
                    placeholder="MM"
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    keyboardType="number-pad"
                    maxLength={2}
                    value={dobMonth}
                    onChangeText={(v) => {
                      setDobMonth(v);
                      if (v.length === 2) yearRef.current?.focus();
                    }}
                  />
                </View>
                <View style={[styles.dobField, { flex: 2 }]}>
                  <Text style={styles.dobLabel}>Year</Text>
                  <TextInput
                    ref={yearRef}
                    style={styles.dobInput}
                    placeholder="YYYY"
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={dobYear}
                    onChangeText={setDobYear}
                  />
                </View>
              </View>

              {dobDay && dobMonth && dobYear.length === 4 && !birthdayDate && (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="warning-outline"
                    size={16}
                    color="#ef4444"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.errorText}>
                    Please enter a valid date.
                  </Text>
                </View>
              )}
              {birthdayDate && age !== null && age < 18 && (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="warning-outline"
                    size={16}
                    color="#ef4444"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.errorText}>
                    You must be at least 18 years old.
                  </Text>
                </View>
              )}
              {birthdayValid && (
                <View style={styles.successBox}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#22c55e"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.successText}>
                    Age confirmed: {age} years old
                  </Text>
                </View>
              )}
            </>
          )}

          {/* Step 3 — Gender */}
          {step === 3 && (
            <>
              <Text style={styles.emoji}>🪞</Text>
              <Text style={styles.stepTitle}>How do you identify?</Text>
              <Text style={styles.stepSubtitle}>
                This helps us show you to the right people.
              </Text>
              <View style={styles.optionsGrid}>
                {GENDER_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt}
                    style={[
                      styles.optionCard,
                      gender === opt && styles.optionCardActive,
                    ]}
                    onPress={() => setGender(opt)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        gender === opt && styles.optionTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                    {gender === opt && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color="#fff"
                      />
                    )}
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* Step 4 — Looking for */}
          {step === 4 && (
            <>
              <Text style={styles.emoji}>💞</Text>
              <Text style={styles.stepTitle}>Who are you looking for?</Text>
              <Text style={styles.stepSubtitle}>
                You can change this anytime in settings.
              </Text>
              <View style={styles.optionsGrid}>
                {LOOKING_FOR_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt}
                    style={[
                      styles.optionCard,
                      lookingFor === opt && styles.optionCardActive,
                    ]}
                    onPress={() => setLookingFor(opt)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        lookingFor === opt && styles.optionTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                    {lookingFor === opt && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color="#fff"
                      />
                    )}
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* Step 5 — Location */}
          {step === 5 && (
            <>
              <Text style={styles.emoji}>📍</Text>
              <Text style={styles.stepTitle}>Where are you based?</Text>
              <Text style={styles.stepSubtitle}>
                Enter your city to see nearby profiles.
              </Text>
              <View style={styles.inputRow}>
                <Ionicons
                  name="location-outline"
                  size={22}
                  color={Colors.primary}
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  style={styles.inlineInput}
                  placeholder="e.g. Mumbai, India"
                  placeholderTextColor="rgba(0,0,0,0.3)"
                  value={location}
                  onChangeText={setLocation}
                  autoFocus
                />
              </View>
              <Text style={styles.hint}>
                Your exact location is never shared publicly.
              </Text>
            </>
          )}
        </ScrollView>

        {/* Footer CTA */}
        <View style={styles.footer}>
          <Pressable
            style={[
              styles.continueBtn,
              (!canProceed() || isSaving) && styles.continueBtnDisabled,
            ]}
            onPress={handleNext}
            disabled={!canProceed() || isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.continueBtnText}>
                  {step === TOTAL_STEPS ? "Finish & Enter Curator" : "Continue"}
                </Text>
                {step < TOTAL_STEPS && (
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color="#fff"
                    style={{ marginLeft: 8 }}
                  />
                )}
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  progressBg: { height: 4, backgroundColor: Colors.surfaceContainerHighest },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: { padding: 4 },
  stepLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(0,0,0,0.35)",
    marginLeft: "auto",
  },
  content: { paddingHorizontal: 24, paddingTop: 4, paddingBottom: 32 },
  emoji: { fontSize: 40, marginBottom: 16 },
  stepTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 10,
    lineHeight: 36,
  },
  stepSubtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.5)",
    marginBottom: 32,
    lineHeight: 22,
  },
  textInput: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 20,
    fontWeight: "700",
    color: Colors.onSurface,
  },
  hint: {
    fontSize: 12,
    color: "rgba(0,0,0,0.35)",
    marginTop: 12,
    marginLeft: 4,
  },
  dobRow: { flexDirection: "row", gap: 12 },
  dobField: {},
  dobLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 8,
    marginLeft: 4,
  },
  dobInput: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 20,
    fontWeight: "700",
    color: Colors.onSurface,
    textAlign: "center",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  errorText: { fontSize: 13, color: "#ef4444" },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(34,197,94,0.08)",
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  successText: { fontSize: 13, color: "#22c55e", fontWeight: "600" },
  optionsGrid: { gap: 12 },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderWidth: 2,
    borderColor: "transparent",
  },
  optionCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: { fontSize: 17, fontWeight: "600", color: Colors.onSurface },
  optionTextActive: { color: "#fff" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  inlineInput: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    color: Colors.onSurface,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 32 : 24,
    paddingTop: 12,
  },
  continueBtn: {
    backgroundColor: Colors.primary,
    height: 58,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  continueBtnDisabled: { opacity: 0.4 },
  continueBtnText: { color: "#fff", fontSize: 17, fontWeight: "700" },
});

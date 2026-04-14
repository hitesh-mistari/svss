import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { Colors } from "../constants/Colors";
import { CURRENT_USER } from "../constants/DummyData"; // fallback default schema
import { supabase } from "../lib/supabase";

export default function ProfileEditScreen() {
  const router = useRouter();
  const [form, setForm] = useState({
    ...CURRENT_USER,
    interests: [] as string[],
  });

  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);

  // Requirement 7: Store and Read User ID (Local Persistence)
  // Requirement 3: GET Profile data from Supabase PostgreSQL
  useEffect(() => {
    const initializeSession = async () => {
      try {
        let storedUid = await AsyncStorage.getItem("@matrimony_user_id");
        if (!storedUid) {
          // generate random unique device ID (in true app, it's Auth UUID)
          storedUid = "user_" + Math.random().toString(36).substring(2, 12);
          await AsyncStorage.setItem("@matrimony_user_id", storedUid);
        }
        setSessionUserId(storedUid);

        // Fetch user from DB
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", storedUid)
          .single();

        if (error && error.code !== "PGRST116") {
          // PGRST116 = zero rows - which is fine for completely new users
          console.error("Supabase GET Error:", error.message);
        }

        if (data) {
          // Hydrate form with real db data. Use functional updater to avoid stale closure
          setForm((prev) => ({
            ...prev,
            name: data.name || "",
            bio: data.bio || "",
            age: data.age || 18,
            location: data.location || "",
            job: data.job || "",
            education: data.education || "",
            lookingFor: data.looking_for || "",
            whyHere: data.why_here || "",
            height: data.height || "",
            drink: data.drink || "",
            speak: data.speak || "",
            starSign: data.star_sign || "",
            religion: data.religion || "",
            interests: data.interests || [],
          }));
        }
      } catch (err: any) {
        Alert.alert("Network Error", err.message);
      } finally {
        setIsFetching(false);
      }
    };

    initializeSession();
  }, []);

  // Requirement 2: POST / UPSERT Profile directly to database
  const handleSave = async () => {
    if (!sessionUserId) return;

    setIsSaving(true);
    try {
      const payload = {
        user_id: sessionUserId,
        name: form.name,
        bio: form.bio,
        age: form.age,
        location: form.location,
        job: form.job,
        education: form.education,
        looking_for: form.lookingFor,
        why_here: form.whyHere,
        height: form.height,
        drink: form.drink,
        speak: form.speak,
        star_sign: form.starSign,
        religion: form.religion,
        interests: form.interests,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "user_id" });

      if (error) throw error;

      router.back();
    } catch (err: any) {
      // Requirement 6: Error Handling
      Alert.alert("Failed to Save", err.message || "Database connection error");
    } finally {
      setIsSaving(false);
    }
  };

  const OptionSelector = ({ label, options, value, onChange }: any) => (
    <View style={styles.fieldSection}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.optionsRow}
      >
        {options.map((opt: string) => (
          <Pressable
            key={opt}
            style={[
              styles.optionChip,
              value === opt && styles.optionChipActive,
            ]}
            onPress={() => onChange(opt)}
          >
            <Text
              style={[
                styles.optionText,
                value === opt && styles.optionTextActive,
              ]}
            >
              {opt}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const InterestSelector = ({ selectedInterests }: any) => {
    const allInterests = [
      "Coffee",
      "Music",
      "Coding",
      "Travel",
      "Arts",
      "Design",
      "Photography",
      "Reading",
      "Fitness",
      "Foodie",
      "Anime",
      "Movies",
    ];

    const toggleInterest = (i: string) => {
      if (form.interests.includes(i)) {
        setForm({
          ...form,
          interests: form.interests.filter((item: string) => item !== i),
        });
      } else {
        setForm({ ...form, interests: [...form.interests, i] });
      }
    };

    return (
      <View style={styles.fieldSection}>
        <Text style={styles.fieldLabel}>Interests</Text>
        <View style={styles.interestsGrid}>
          {allInterests.map((i) => {
            const isActive = form.interests.includes(i);
            return (
              <Pressable
                key={i}
                style={[
                  styles.interestChip,
                  isActive && styles.interestChipActive,
                ]}
                onPress={() => toggleInterest(i)}
              >
                <Text
                  style={[
                    styles.interestText,
                    isActive && styles.interestTextActive,
                  ]}
                >
                  {i}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  if (isFetching) {
    return (
      <View
        style={[
          styles.safeArea,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={{ marginTop: 12, color: Colors.primary }}>
          Connecting to Supabase...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            disabled={isSaving}
          >
            <Ionicons name="close" size={28} color={Colors.onSurface} />
          </Pressable>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Pressable
            onPress={handleSave}
            style={[styles.saveBtn, isSaving && { opacity: 0.5 }]}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput
              style={styles.textInput}
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Bio</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={form.bio}
              onChangeText={(t) => setForm({ ...form, bio: t })}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.inputGroupRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
              <Text style={styles.fieldLabel}>Age</Text>
              <TextInput
                style={styles.textInput}
                value={form.age.toString()}
                keyboardType="numeric"
                onChangeText={(t) =>
                  setForm({ ...form, age: parseInt(t) || 0 })
                }
              />
            </View>
            <View style={[styles.inputGroup, { flex: 2 }]}>
              <Text style={styles.fieldLabel}>Location</Text>
              <TextInput
                style={styles.textInput}
                value={form.location}
                onChangeText={(t) => setForm({ ...form, location: t })}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Job Title & Company</Text>
            <TextInput
              style={styles.textInput}
              value={form.job}
              onChangeText={(t) => setForm({ ...form, job: t })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Education</Text>
            <TextInput
              style={styles.textInput}
              value={form.education}
              onChangeText={(t) => setForm({ ...form, education: t })}
            />
          </View>

          <View style={styles.divider} />
          <Text style={styles.sectionHeader}>Preferences & Intentions</Text>

          <OptionSelector
            label="Looking for"
            options={["Men", "Women", "Everyone"]}
            value={form.lookingFor}
            onChange={(val: string) => setForm({ ...form, lookingFor: val })}
          />

          <OptionSelector
            label="Why you're here"
            options={[
              "Ready For Relationship",
              "Open to Chat",
              "Here to Date",
              "Just Looking",
            ]}
            value={form.whyHere}
            onChange={(val: string) => setForm({ ...form, whyHere: val })}
          />

          <View style={styles.divider} />
          <Text style={styles.sectionHeader}>More About You</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Height</Text>
            <TextInput
              style={styles.textInput}
              value={form.height}
              onChangeText={(t) => setForm({ ...form, height: t })}
              placeholder="e.g. 5'10&quot;"
            />
          </View>

          <OptionSelector
            label="Drinking"
            options={["Regular", "Occasionally", "Wine", "Never"]}
            value={form.drink}
            onChange={(val: string) => setForm({ ...form, drink: val })}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Languages you speak</Text>
            <TextInput
              style={styles.textInput}
              value={form.speak}
              onChangeText={(t) => setForm({ ...form, speak: t })}
            />
          </View>

          <OptionSelector
            label="Star Sign"
            options={[
              "Aries",
              "Taurus",
              "Gemini",
              "Cancer",
              "Leo",
              "Virgo",
              "Libra",
              "Scorpio",
              "Sagittarius",
              "Capricorn",
              "Aquarius",
              "Pisces",
            ]}
            value={form.starSign}
            onChange={(val: string) => setForm({ ...form, starSign: val })}
          />

          <OptionSelector
            label="Religion"
            options={[
              "Hindu",
              "Muslim",
              "Christian",
              "Sikh",
              "Buddhist",
              "Jain",
              "Other",
              "Prefer not to say",
            ]}
            value={form.religion}
            onChange={(val: string) => setForm({ ...form, religion: val })}
          />

          <View style={styles.divider} />

          <InterestSelector selectedInterests={form.interests} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
    backgroundColor: "#fff",
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.onSurface,
  },
  saveBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    borderRadius: 999,
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputGroupRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 8,
    marginLeft: 4,
  },
  textInput: {
    backgroundColor: Colors.surfaceContainerHighest,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    color: Colors.onSurface,
    fontWeight: "500",
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    marginVertical: 24,
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 20,
  },
  fieldSection: {
    marginBottom: 24,
  },
  optionsRow: {
    gap: 8,
    paddingRight: 20,
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  optionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(0,0,0,0.6)",
  },
  optionTextActive: {
    color: "#fff",
  },
  interestsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  interestChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 12,
  },
  interestChipActive: {
    backgroundColor: Colors.secondary,
  },
  interestText: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(0,0,0,0.6)",
  },
  interestTextActive: {
    color: "#fff",
  },
});

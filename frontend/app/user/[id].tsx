import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

export default function UserProfileDetail() {
  const { id, isMatch } = useLocalSearchParams();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", id as string)
        .single();
      if (data) setUser(data);
      setIsLoading(false);
    };
    fetchUser();
    checkIfLiked();
  }, [id]);

  const checkIfLiked = async () => {
    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId) return;
    const { data } = await supabase
      .from("swipes")
      .select("id")
      .eq("actor_id", myId)
      .eq("target_id", id as string)
      .eq("action", "LIKE")
      .maybeSingle();
    setIsLiked(!!data);
  };

  const handleToggleLike = async () => {
    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId || !user) return;
    setIsLiking(true);

    if (isLiked) {
      // Unlike — remove from swipes
      await supabase
        .from("swipes")
        .delete()
        .eq("actor_id", myId)
        .eq("target_id", user.user_id);
      setIsLiked(false);
    } else {
      // Like — upsert into swipes
      const { error } = await supabase
        .from("swipes")
        .upsert(
          { actor_id: myId, target_id: user.user_id, action: "LIKE" },
          { onConflict: "actor_id,target_id" },
        );
      if (!error) setIsLiked(true);
      else Alert.alert("Error", "Could not save like. Try again.");
    }
    setIsLiking(false);
  };

  if (isLoading) {
    return (
      <View style={styles.errorContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>User not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        bounces={false}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroContainer}>
          <Image source={{ uri: user.image }} style={styles.heroImage} />

          <View style={styles.gradientOverlay} />

          {/* Header Controls */}
          <SafeAreaView style={styles.headerControls}>
            <Pressable style={styles.iconButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </Pressable>
            <Pressable style={styles.iconButton}>
              <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
            </Pressable>
          </SafeAreaView>

          <View style={styles.heroInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.nameText}>{user.name}</Text>
              <Text style={styles.ageText}>{user.age}</Text>
              {user.isOnline && <View style={styles.onlineDot} />}
            </View>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color="#fff" />
              <Text style={styles.locationText}>{user.location}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bodyContainer}>
          {/* Highlights */}
          <View style={styles.highlightsRow}>
            <View style={styles.highlightBadge}>
              <Ionicons
                name="briefcase-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.highlightText}>{user.job}</Text>
            </View>
            <View style={styles.highlightBadge}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.highlightText}>Verified</Text>
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bioText}>{user.bio}</Text>
          </View>

          {/* Interests */}
          {user.interests && user.interests.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Interests</Text>
              <View style={styles.interestsContainer}>
                {user.interests.map((interest: string, idx: number) => (
                  <View key={idx} style={styles.interestChip}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Match Score */}
          <View style={styles.scoreSection}>
            <View style={styles.scoreIconContainer}>
              <Ionicons name="sparkles" size={24} color={Colors.secondary} />
            </View>
            <View style={styles.scoreContent}>
              <Text style={styles.scoreTitle}>
                {user.score || 85}% Compatible
              </Text>
              <Text style={styles.scoreSubtitle}>
                You both share similar interests
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Bar */}
      {isMatch !== "true" && (
        <View style={styles.bottomBar}>
          <Pressable
            style={[styles.actionBtn, styles.closeBtn]}
            onPress={() => router.back()}
          >
            <Ionicons name="close" size={32} color="#5d3f3d" />
          </Pressable>
          <Pressable style={[styles.actionBtn, styles.superBtn]}>
            <Ionicons name="flash" size={24} color="#fff" />
          </Pressable>
          <Pressable
            style={[
              styles.actionBtn,
              styles.likeBtn,
              isLiked && styles.likeBtnActive,
            ]}
            onPress={handleToggleLike}
            disabled={isLiking}
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={36}
              color="#fff"
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.surface,
  },
  errorText: {
    fontSize: 18,
    color: Colors.onSurface,
    fontWeight: "600",
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  backBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    width: "100%",
    height: 500,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  headerControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 20 : 0,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(10px)", // web
  },
  heroInfo: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 12,
    marginBottom: 8,
  },
  nameText: {
    fontSize: 40,
    fontWeight: "800",
    color: "#fff",
  },
  ageText: {
    fontSize: 28,
    fontWeight: "300",
    color: "rgba(255,255,255,0.8)",
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#22c55e",
    marginLeft: 4,
    alignSelf: "center",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "500",
  },
  bodyContainer: {
    padding: 24,
    paddingBottom: 150,
  },
  highlightsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
    flexWrap: "wrap",
  },
  highlightBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  highlightText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.onSurface,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 16,
    lineHeight: 26,
    color: "rgba(30,25,41,0.8)",
  },
  interestsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  interestChip: {
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  interestText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.secondary,
    letterSpacing: 0.5,
  },
  scoreSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.secondaryFixed,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(232, 222, 255, 0.5)",
  },
  scoreIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  scoreContent: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.secondary,
    marginBottom: 4,
  },
  scoreSubtitle: {
    fontSize: 14,
    color: "rgba(32, 0, 95, 0.7)",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    paddingTop: 20,
    gap: 24,
    backgroundColor: "rgba(254, 247, 255, 0.8)", // Blur substitute
  },
  actionBtn: {
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  closeBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#fff",
  },
  superBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.secondary,
  },
  likeBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
  },
  likeBtnActive: {
    backgroundColor: "#c8002a",
    transform: [{ scale: 1.08 }],
  },
});

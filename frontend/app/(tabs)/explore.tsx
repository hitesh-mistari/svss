import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

export default function LikedProfilesScreen() {
  const router = useRouter();
  const [likedProfiles, setLikedProfiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      fetchLikedProfiles();
    }, []),
  );

  const fetchLikedProfiles = async () => {
    setIsLoading(true);
    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId) {
      setIsLoading(false);
      return;
    }

    // Get all user_ids I LIKED from the swipes table
    const { data: swipeRows, error: swipeError } = await supabase
      .from("swipes")
      .select("target_id, created_at")
      .eq("actor_id", myId)
      .eq("action", "LIKE")
      .order("created_at", { ascending: false });

    if (swipeError) {
      console.error("Swipes fetch error:", swipeError.message);
      setLikedProfiles([]);
      setIsLoading(false);
      return;
    }

    if (!swipeRows || swipeRows.length === 0) {
      setLikedProfiles([]);
      setIsLoading(false);
      return;
    }

    const likedIds = swipeRows.map((s) => s.target_id);

    // Fetch full profile data for those user_ids
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .in("user_id", likedIds);

    if (profilesError) {
      console.error("Profiles fetch error:", profilesError.message);
    }

    if (profiles && profiles.length > 0) {
      // Preserve the order from swipes (most recent first)
      const orderedProfiles = likedIds
        .map((id) => profiles.find((p) => p.user_id === id))
        .filter(Boolean);
      setLikedProfiles(orderedProfiles);
    } else {
      // swipes exist but profiles table has no matching rows yet
      // (e.g. liked profiles haven't created their profile yet)
      setLikedProfiles([]);
    }

    setIsLoading(false);
  };

  const handleRemoveLike = async (targetUserId: string) => {
    Alert.alert(
      "Remove Like",
      "Are you sure you want to unlike this profile?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const myId = await AsyncStorage.getItem("@matrimony_user_id");
            if (!myId) return;

            // Delete the swipe from the database
            await supabase
              .from("swipes")
              .delete()
              .eq("actor_id", myId)
              .eq("target_id", targetUserId);

            // Remove from local state instantly
            setLikedProfiles((prev) =>
              prev.filter((p) => p.user_id !== targetUserId),
            );
          },
        },
      ],
    );
  };

  const handleStartChat = (targetUser: any) => {
    // Navigate to user profile in match mode to initiate chat
    router.push(`/user/${targetUser.user_id}?isMatch=true` as any);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.cardWrapper}>
      <Pressable
        style={styles.cardContainer}
        onPress={() => router.push(`/user/${item.user_id}` as any)}
      >
        <Image
          source={{
            uri:
              item.image ||
              "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?q=80&w=600&auto=format&fit=crop",
          }}
          style={styles.cardImage}
        />
        <View style={styles.cardGradient}>
          <View style={styles.cardHeader}>
            {item.isOnline && <View style={styles.onlineDot} />}
            <Text style={styles.cardTitle}>
              {item.name}, {item.age}
            </Text>
          </View>
          <Text style={styles.cardSubtitle}>{item.job || item.location}</Text>
        </View>
      </Pressable>

      {/* Action Buttons Overlay */}
      <View style={styles.cardActions}>
        <Pressable
          style={[styles.cardActionBtn, styles.chatBtn]}
          onPress={() => handleStartChat(item)}
        >
          <Ionicons name="chatbubble" size={16} color="#fff" />
        </Pressable>
        <Pressable
          style={[styles.cardActionBtn, styles.removeBtn]}
          onPress={() => handleRemoveLike(item.user_id)}
        >
          <Ionicons name="close" size={16} color="#fff" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLogo}>Curator</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.countBadge}>
            <Ionicons name="heart" size={14} color="#fff" />
            <Text style={styles.countText}>{likedProfiles.length}</Text>
          </View>
        </View>
      </View>

      {/* Title Section */}
      <View style={styles.titleSection}>
        <Text style={styles.titleText}>Liked</Text>
        <Text style={styles.subtitleText}>
          Profiles you've shown interest in
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading liked profiles...</Text>
        </View>
      ) : likedProfiles.length > 0 ? (
        <FlatList
          data={likedProfiles}
          renderItem={renderItem}
          keyExtractor={(item) => item.user_id || item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyStateContainer}>
          <View style={styles.emptyIconBg}>
            <Ionicons name="heart-outline" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No liked profiles yet</Text>
          <Text style={styles.emptySubtitle}>
            Start swiping on the Match tab to build your liked list!
          </Text>
          <Pressable
            style={styles.goSwipeBtn}
            onPress={() => router.push("/(tabs)/encounters" as any)}
          >
            <Ionicons name="heart" size={18} color="#fff" />
            <Text style={styles.goSwipeBtnText}>Start Matching</Text>
          </Pressable>
        </View>
      )}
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
    paddingHorizontal: 20,
    backgroundColor: "rgba(254, 247, 255, 0.95)",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerLogo: {
    fontSize: 24,
    fontWeight: "900",
    color: Colors.primary,
    fontStyle: "italic",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  countText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
  },
  titleSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  titleText: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.onSurface,
  },
  subtitleText: {
    fontSize: 14,
    color: "rgba(0,0,0,0.45)",
    marginTop: 4,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: Colors.primary,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 120 : 90,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardWrapper: {
    width: "48%",
    position: "relative",
  },
  cardContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surfaceContainer,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22c55e",
    shadowColor: "#22c55e",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  cardSubtitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  cardActions: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "column",
    gap: 8,
  },
  cardActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  chatBtn: {
    backgroundColor: Colors.secondary,
  },
  removeBtn: {
    backgroundColor: "rgba(239, 68, 68, 0.9)",
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(170, 0, 28, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.45)",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  goSwipeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
  },
  goSwipeBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
    Modal,
    PanResponder,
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

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = 0.25 * SCREEN_WIDTH;

export default function EncountersScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profilesList, setProfilesList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      fetchLiveProfiles();
    }, []),
  );

  const fetchLiveProfiles = async () => {
    setIsLoading(true);
    const myId = await AsyncStorage.getItem("@matrimony_user_id");

    // Fetch real people from database!
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .neq("user_id", myId || ""); // Exclude myself

    if (data) {
      setProfilesList(data);
    }
    setIsLoading(false);
  };
  const [showNotifModal, setShowNotifModal] = useState(false);

  const position = useRef(new Animated.ValueXY()).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
        // Trigger swipe only if horizontal movement is dominant
        return (
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.5 &&
          Math.abs(gestureState.dx) > 10
        );
      },
      onPanResponderMove: (event, gestureState) => {
        position.setValue({ x: gestureState.dx, y: 0 }); // Only animate horizontally
      },
      onPanResponderRelease: (event, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          forceSwipe("right");
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          forceSwipe("left");
        } else {
          resetPosition();
        }
      },
    }),
  ).current;

  const forceSwipe = (direction: "right" | "left") => {
    const x = direction === "right" ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5;
    // Capture the profile NOW before index changes
    const swipedProfile = profilesList[currentIndex];
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 250,
      useNativeDriver: true,
    }).start(() => onSwipeComplete(direction, swipedProfile));
  };

  const onSwipeComplete = async (
    direction: "right" | "left",
    swipedProfile: any,
  ) => {
    setCurrentIndex((prev) => prev + 1);
    position.setValue({ x: 0, y: 0 });

    if (!swipedProfile) return;

    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId) return;

    // Ensure the actor has a profile row first (handles guest/quick-sign-in users)
    await supabase
      .from("profiles")
      .upsert(
        { user_id: myId, name: "Curator User" },
        { onConflict: "user_id", ignoreDuplicates: true },
      );

    const { error } = await supabase.from("swipes").upsert(
      {
        actor_id: myId,
        target_id: swipedProfile.user_id,
        action: direction === "right" ? "LIKE" : "NOPE",
      },
      { onConflict: "actor_id,target_id" },
    );

    if (error) {
      console.error("Swipe save error:", error.message);
    }
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
    }).start();
  };

  // Interpolate rotations and overlays for fluid modern aesthetic
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ["-5deg", "0deg", "5deg"],
    extrapolate: "clamp",
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SCREEN_WIDTH / 4],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 4, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const activeProfile = profilesList[currentIndex];

  const handleLike = () => forceSwipe("right");
  const handleDislike = () => forceSwipe("left");

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLogo}>Curator</Text>
        </View>
        <View style={styles.headerRight}>
          {/* Notification functionality kept working precisely */}
          <Pressable
            style={styles.iconButton}
            onPress={() => setShowNotifModal(true)}
          >
            <Ionicons
              name="notifications-outline"
              size={28}
              color={Colors.primary}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.cardContainer}>
        {isLoading ? (
          <View style={styles.noMoreCards}>
            <Ionicons name="search-outline" size={64} color="rgba(0,0,0,0.1)" />
            <Text style={styles.noMoreText}>Looking for matches...</Text>
          </View>
        ) : activeProfile ? (
          <Animated.View
            {...panResponder.panHandlers}
            style={[{ transform: [{ translateX: position.x }, { rotate }] }]}
          >
            {/* Navigates correctly to profile while swiping handles PanResponder */}
            <Pressable
              onPress={() =>
                router.push(`/user/${activeProfile.user_id}` as any)
              }
            >
              {/* Profile Canvas */}
              <View style={styles.profileCanvas}>
                <Image
                  source={{ uri: activeProfile.image }}
                  style={styles.profileImage}
                />
                <View style={styles.gradientOverlay} />

                <View style={styles.badgeContainer}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>JUST JOINED</Text>
                  </View>
                </View>

                <View style={styles.verifiedIcon}>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                </View>

                {/* LIKE/NOPE Overlays */}
                <Animated.View
                  style={[
                    styles.stampOverlay,
                    styles.stampLike,
                    { opacity: likeOpacity },
                  ]}
                >
                  <Text style={styles.stampTextLike}>LIKE</Text>
                </Animated.View>
                <Animated.View
                  style={[
                    styles.stampOverlay,
                    styles.stampNope,
                    { opacity: nopeOpacity },
                  ]}
                >
                  <Text style={styles.stampTextNope}>NOPE</Text>
                </Animated.View>

                <View style={styles.profileInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>
                      {activeProfile.name || "Anonymous"}
                    </Text>
                    <Text style={styles.age}>{activeProfile.age}</Text>
                  </View>
                  <View style={styles.locationRow}>
                    <Ionicons name="location-sharp" size={16} color="#fff" />
                    <Text style={styles.locationText}>
                      {activeProfile.location || "Nearby"}
                    </Text>
                  </View>
                </View>

                {/* Action Buttons (Correctly updated with no Electric purple icon) */}
                <View style={styles.actionButtons}>
                  <Pressable
                    style={[styles.actionBtn, styles.actionBtnSmall]}
                    onPress={handleDislike}
                  >
                    <Ionicons name="close" size={28} color="#5d3f3d" />
                  </Pressable>
                  <Pressable
                    style={[styles.actionBtn, styles.actionBtnLarge]}
                    onPress={handleLike}
                  >
                    <Ionicons name="heart" size={32} color="#fff" />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        ) : (
          <View style={styles.noMoreCards}>
            <Ionicons
              name="compass-outline"
              size={64}
              color="rgba(0,0,0,0.1)"
            />
            <Text style={styles.noMoreText}>No more profiles nearby.</Text>
            <Text style={styles.noMoreSubText}>
              Check back later or adjust your filters.
            </Text>
            <Pressable
              style={styles.resetBtn}
              onPress={() => setCurrentIndex(0)}
            >
              <Text style={styles.resetBtnText}>Restart Queue</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Notifications Modal */}
      <Modal visible={showNotifModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentScrollable}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <Pressable onPress={() => setShowNotifModal(false)}>
                <Ionicons name="close" size={28} color={Colors.onSurface} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.notifItem}>
                <View
                  style={[
                    styles.notifIcon,
                    { backgroundColor: Colors.primary },
                  ]}
                >
                  <Ionicons name="heart" size={16} color="#fff" />
                </View>
                <View style={styles.notifTextContainer}>
                  <Text style={styles.notifText}>
                    <Text style={{ fontWeight: "bold" }}>
                      Someone liked you!
                    </Text>{" "}
                    Check out your encounters to see who.
                  </Text>
                  <Text style={styles.notifTime}>2h ago</Text>
                </View>
              </View>
              <View style={styles.notifItem}>
                <View
                  style={[
                    styles.notifIcon,
                    { backgroundColor: Colors.secondary },
                  ]}
                >
                  <Ionicons name="chatbubble" size={16} color="#fff" />
                </View>
                <View style={styles.notifTextContainer}>
                  <Text style={styles.notifText}>
                    <Text style={{ fontWeight: "bold" }}>New Message</Text> from
                    Sayali.
                  </Text>
                  <Text style={styles.notifTime}>5h ago</Text>
                </View>
              </View>
              <View style={styles.notifItem}>
                <View
                  style={[styles.notifIcon, { backgroundColor: "#22c55e" }]}
                >
                  <Ionicons name="sparkles" size={16} color="#fff" />
                </View>
                <View style={styles.notifTextContainer}>
                  <Text style={styles.notifText}>
                    <Text style={{ fontWeight: "bold" }}>Match Suggestion</Text>{" "}
                    High compatibility with Varsha based on your interests.
                  </Text>
                  <Text style={styles.notifTime}>1d ago</Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  cardContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 24, // Tab bar padding
  },
  profileCanvas: {
    width: "100%",
    height: Dimensions.get("window").height * 0.72,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    overflow: "hidden", // Ensure image stays rounded
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  badgeContainer: {
    position: "absolute",
    top: 24,
    left: 24,
  },
  badge: {
    backgroundColor: "rgba(170, 0, 28, 0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  verifiedIcon: {
    position: "absolute",
    top: 24,
    right: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  stampOverlay: {
    position: "absolute",
    top: 80,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 4,
    zIndex: 10,
  },
  stampLike: {
    left: 20,
    borderColor: "#4ade80", // green
    transform: [{ rotate: "-15deg" }],
  },
  stampTextLike: {
    color: "#4ade80",
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: 2,
  },
  stampNope: {
    right: 20,
    borderColor: "#ef4444", // red
    transform: [{ rotate: "15deg" }],
  },
  stampTextNope: {
    color: "#ef4444",
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: 2,
  },
  profileInfo: {
    position: "absolute",
    bottom: 110, // Safely above the bottom action buttons
    left: 24,
    right: 24,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 12,
    marginBottom: 8,
  },
  name: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
  },
  age: {
    fontSize: 24,
    fontWeight: "300",
    color: "rgba(255,255,255,0.8)",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  actionButtons: {
    position: "absolute",
    bottom: 30, // Placed dynamically inside the overflowing canvas
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    zIndex: 10,
  },
  actionBtn: {
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  actionBtnSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
  },
  actionBtnLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
  },
  adButtonText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  noMoreCards: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Dimensions.get("window").height * 0.2,
  },
  noMoreText: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.onSurface,
    marginTop: 16,
  },
  noMoreSubText: {
    fontSize: 14,
    color: "rgba(0,0,0,0.5)",
    marginTop: 8,
    marginBottom: 32,
  },
  resetBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 999,
  },
  resetBtnText: {
    color: Colors.primary,
    fontWeight: "700",
    fontSize: 16,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContentScrollable: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.onSurface,
  },
  notifItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  notifIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  notifTextContainer: {
    flex: 1,
  },
  notifText: {
    fontSize: 14,
    color: Colors.onSurface,
    lineHeight: 20,
  },
  notifTime: {
    fontSize: 12,
    color: "rgba(0,0,0,0.4)",
    marginTop: 4,
  },
});

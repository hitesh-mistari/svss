import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Image,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { supabase } from "../../lib/supabase";

export default function DiscoveryScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"Everyone" | "For you">(
    "Everyone",
  );
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [profilesList, setProfilesList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useFocusEffect(
    React.useCallback(() => {
      fetchLiveProfiles();
    }, []),
  );

  const fetchLiveProfiles = async () => {
    setIsLoading(true);
    const myId = await AsyncStorage.getItem("@matrimony_user_id");

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .neq("user_id", myId || "");

    if (data) {
      setProfilesList(data);
    }

    // Also fetch which profiles the user has already liked
    if (myId) {
      const { data: swipes } = await supabase
        .from("swipes")
        .select("target_id")
        .eq("actor_id", myId)
        .eq("action", "LIKE");
      if (swipes) {
        setLikedIds(new Set(swipes.map((s) => s.target_id)));
      }
    }

    setIsLoading(false);
  };

  const handleToggleLike = async (targetUserId: string) => {
    const myId = await AsyncStorage.getItem("@matrimony_user_id");
    if (!myId) return;

    const alreadyLiked = likedIds.has(targetUserId);

    if (alreadyLiked) {
      await supabase
        .from("swipes")
        .delete()
        .eq("actor_id", myId)
        .eq("target_id", targetUserId);
      setLikedIds((prev) => {
        const next = new Set(prev);
        next.delete(targetUserId);
        return next;
      });
    } else {
      await supabase
        .from("swipes")
        .upsert(
          { actor_id: myId, target_id: targetUserId, action: "LIKE" },
          { onConflict: "actor_id,target_id" },
        );
      setLikedIds((prev) => new Set(prev).add(targetUserId));
    }
  };

  // Expandable Filter States
  const [expandedFilter, setExpandedFilter] = useState<string | null>(null);

  // Active Filter Criteria
  const [filters, setFilters] = useState({
    showMe: "Everyone",
    ageRange: "18 - 30",
    location: "People nearby",
    isOnlineNow: false,
    interest: "All",
  });

  const [appliedFilters, setAppliedFilters] = useState({ ...filters });

  const toggleFilterExpand = (filterName: string) => {
    setExpandedFilter(expandedFilter === filterName ? null : filterName);
  };

  const handleApplyFilters = () => {
    setAppliedFilters({ ...filters });
    setShowFilterModal(false);
  };

  const clearFilters = () => {
    const defaultFilters = {
      showMe: "Everyone",
      ageRange: "All",
      location: "People nearby",
      isOnlineNow: false,
      interest: "All",
    };
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

  // Filter Logic
  const getFilteredProfiles = () => {
    let list = profilesList;

    // For you
    if (activeTab === "For you") {
      list = list.filter((p) => (p.score || 80) > 85);
    }

    // Apply exact filters
    if (appliedFilters.showMe !== "Everyone") {
      list = list.filter((p) => p.gender === appliedFilters.showMe);
    }

    if (appliedFilters.isOnlineNow) {
      list = list.filter((p) => p.isOnline);
    }

    // Basic Age range filter
    if (appliedFilters.ageRange !== "All") {
      const [minStr, maxStr] = appliedFilters.ageRange.split(" - ");
      if (minStr && maxStr) {
        const min = parseInt(minStr, 10);
        const max = parseInt(maxStr, 10);
        list = list.filter((p) => p.age >= min && p.age <= max);
      }
    }

    if (appliedFilters.interest !== "All") {
      list = list.filter(
        (p) => p.interests && p.interests.includes(appliedFilters.interest),
      );
    }

    return list;
  };

  const displayedProfiles = useMemo(getFilteredProfiles, [
    activeTab,
    appliedFilters,
    profilesList,
  ]);

  // Filter based on search query
  const searchedProfiles = profilesList.filter((p) =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.cardWrapper}>
      <Pressable
        style={styles.cardContainer}
        onPress={() => router.push(`/user/${item.user_id}`)}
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
          <Text style={styles.cardSubtitle}>{item.job}</Text>
        </View>
      </Pressable>
      {/* Like button overlay on card */}
      <Pressable
        style={[
          styles.cardLikeBtn,
          likedIds.has(item.user_id) && styles.cardLikeBtnActive,
        ]}
        onPress={() => handleToggleLike(item.user_id)}
      >
        <Ionicons
          name={likedIds.has(item.user_id) ? "heart" : "heart-outline"}
          size={18}
          color="#fff"
        />
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLogo}>Curator</Text>
        </View>

        <View style={styles.headerRight}>
          <Pressable
            style={styles.actionButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons
              name="options-outline"
              size={22}
              color={Colors.onSurface}
            />
          </Pressable>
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tabsContainer}>
          <Pressable
            onPress={() => setActiveTab("Everyone")}
            style={activeTab === "Everyone" ? styles.activeTabContainer : {}}
          >
            <Text
              style={
                activeTab === "Everyone"
                  ? styles.activeTabText
                  : styles.inactiveTabText
              }
            >
              Everyone
            </Text>
            {activeTab === "Everyone" && (
              <View style={styles.activeTabIndicator} />
            )}
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("For you")}
            style={activeTab === "For you" ? styles.activeTabContainer : {}}
          >
            <Text
              style={
                activeTab === "For you"
                  ? styles.activeTabText
                  : styles.inactiveTabText
              }
            >
              For you
            </Text>
            {activeTab === "For you" && (
              <View style={styles.activeTabIndicator} />
            )}
          </Pressable>
        </View>

        {displayedProfiles.length > 0 ? (
          <FlatList
            data={displayedProfiles}
            renderItem={renderItem}
            keyExtractor={(item) => item.user_id || item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyFilterState}>
            <Ionicons name="sad-outline" size={64} color="rgba(0,0,0,0.1)" />
            <Text style={styles.emptyFilterText}>
              No profiles found matching your filters.
            </Text>
            <Pressable style={styles.clearFilterBtn} onPress={clearFilters}>
              <Text style={styles.clearFilterBtnText}>Clear Filters</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button (Search) */}
      <Pressable style={styles.fab} onPress={() => setShowSearchModal(true)}>
        <Ionicons name="search" size={28} color={Colors.surface} />
      </Pressable>

      {/* Filter Modal */}
      <Modal visible={showFilterModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
              <Pressable onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={28} color={Colors.onSurface} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 500 }}
            >
              {/* Show Me */}
              <Pressable
                style={styles.filterRow}
                onPress={() => toggleFilterExpand("showMe")}
              >
                <Text style={styles.filterLabel}>Show me</Text>
                <View style={styles.filterRight}>
                  <Text style={styles.filterValue}>{filters.showMe}</Text>
                  <Ionicons
                    name={
                      expandedFilter === "showMe"
                        ? "chevron-down"
                        : "chevron-forward"
                    }
                    size={16}
                    color="rgba(0,0,0,0.3)"
                  />
                </View>
              </Pressable>
              {expandedFilter === "showMe" && (
                <View style={styles.expandedOptions}>
                  {["Everyone", "Men", "Women"].map((opt) => (
                    <Pressable
                      key={opt}
                      style={styles.optionPill}
                      onPress={() => {
                        setFilters({ ...filters, showMe: opt });
                        setExpandedFilter(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          filters.showMe === opt && styles.optionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
              <View style={styles.filterDivider} />

              {/* Age Range */}
              <Pressable
                style={styles.filterRow}
                onPress={() => toggleFilterExpand("ageRange")}
              >
                <Text style={styles.filterLabel}>Age range</Text>
                <View style={styles.filterRight}>
                  <Text style={styles.filterValue}>{filters.ageRange}</Text>
                  <Ionicons
                    name={
                      expandedFilter === "ageRange"
                        ? "chevron-down"
                        : "chevron-forward"
                    }
                    size={16}
                    color="rgba(0,0,0,0.3)"
                  />
                </View>
              </Pressable>
              {expandedFilter === "ageRange" && (
                <View style={styles.expandedOptions}>
                  {["All", "18 - 25", "18 - 30", "31 - 40"].map((opt) => (
                    <Pressable
                      key={opt}
                      style={styles.optionPill}
                      onPress={() => {
                        setFilters({ ...filters, ageRange: opt });
                        setExpandedFilter(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          filters.ageRange === opt && styles.optionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
              <View style={styles.filterDivider} />

              {/* Location */}
              <Pressable
                style={styles.filterRow}
                onPress={() => toggleFilterExpand("location")}
              >
                <Text style={styles.filterLabel}>Location</Text>
                <View style={styles.filterRight}>
                  <Text style={styles.filterValue}>{filters.location}</Text>
                  <Ionicons
                    name={
                      expandedFilter === "location"
                        ? "chevron-down"
                        : "chevron-forward"
                    }
                    size={16}
                    color="rgba(0,0,0,0.3)"
                  />
                </View>
              </Pressable>
              {expandedFilter === "location" && (
                <View style={styles.expandedOptionsVertical}>
                  <Pressable
                    style={styles.optionPill}
                    onPress={() => {
                      setFilters({ ...filters, location: "People nearby" });
                      setExpandedFilter(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        filters.location === "People nearby" &&
                          styles.optionTextActive,
                      ]}
                    >
                      People nearby
                    </Text>
                  </Pressable>
                  <TextInput
                    style={styles.locationInput}
                    placeholder="Enter city or place..."
                    value={
                      filters.location !== "People nearby"
                        ? filters.location
                        : ""
                    }
                    onChangeText={(text) =>
                      setFilters({ ...filters, location: text })
                    }
                  />
                </View>
              )}
              <View style={styles.filterDivider} />

              {/* Online Now */}
              <View style={styles.filterRow}>
                <Text style={styles.filterLabel}>Online now</Text>
                <Switch
                  value={filters.isOnlineNow}
                  onValueChange={(val) =>
                    setFilters({ ...filters, isOnlineNow: val })
                  }
                  trackColor={{
                    false: "rgba(0,0,0,0.1)",
                    true: Colors.primary,
                  }}
                  thumbColor="#fff"
                />
              </View>
              <View style={styles.filterDivider} />

              {/* More Options */}
              <Pressable
                style={styles.filterRow}
                onPress={() => toggleFilterExpand("interest")}
              >
                <Text style={styles.filterLabel}>More options (Interests)</Text>
                <View style={styles.filterRight}>
                  <Text style={styles.filterValue}>{filters.interest}</Text>
                  <Ionicons
                    name={
                      expandedFilter === "interest"
                        ? "chevron-down"
                        : "chevron-forward"
                    }
                    size={16}
                    color="rgba(0,0,0,0.3)"
                  />
                </View>
              </Pressable>
              {expandedFilter === "interest" && (
                <View style={styles.expandedOptions}>
                  {[
                    "All",
                    "Arts",
                    "Coffee",
                    "Design",
                    "Music",
                    "Photography",
                  ].map((opt) => (
                    <Pressable
                      key={opt}
                      style={styles.optionPill}
                      onPress={() => {
                        setFilters({ ...filters, interest: opt });
                        setExpandedFilter(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          filters.interest === opt && styles.optionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </ScrollView>

            <View style={styles.filterActions}>
              <Pressable
                style={styles.clearFilterBtnSecondary}
                onPress={clearFilters}
              >
                <Text style={styles.clearFilterBtnTextSecondary}>Clear</Text>
              </Pressable>
              <Pressable style={styles.applyBtn} onPress={handleApplyFilters}>
                <Text style={styles.applyBtnText}>Apply filters</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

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

      {/* Search Modal */}
      <Modal visible={showSearchModal} animationType="fade" transparent={true}>
        <View style={styles.fullScreenModal}>
          <SafeAreaView style={styles.searchHeaderArea}>
            <View style={styles.searchHeader}>
              <Pressable
                onPress={() => setShowSearchModal(false)}
                style={{ marginRight: 12 }}
              >
                <Ionicons
                  name="arrow-back"
                  size={28}
                  color={Colors.onSurface}
                />
              </Pressable>
              <View style={styles.searchInputContainer}>
                <Ionicons
                  name="search"
                  size={20}
                  color="rgba(0,0,0,0.4)"
                  style={{ marginHorizontal: 8 }}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search profiles by name..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
                {searchQuery.length > 0 && (
                  <Pressable
                    onPress={() => setSearchQuery("")}
                    style={{ marginRight: 8 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color="rgba(0,0,0,0.4)"
                    />
                  </Pressable>
                )}
              </View>
            </View>
          </SafeAreaView>
          <ScrollView style={styles.searchResultsContainer}>
            {searchQuery === "" ? (
              <View style={styles.emptyState}>
                <Ionicons name="search" size={48} color="rgba(0,0,0,0.1)" />
                <Text style={styles.emptyText}>Find your next match</Text>
              </View>
            ) : searchedProfiles.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  No users found with name "{searchQuery}"
                </Text>
              </View>
            ) : (
              <FlatList
                data={searchedProfiles}
                renderItem={renderItem}
                keyExtractor={(item) => item.user_id || item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                scrollEnabled={false}
              />
            )}
          </ScrollView>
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
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceContainerLow,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  tabsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    marginTop: 16,
    marginBottom: 24,
  },
  activeTabContainer: {
    paddingVertical: 4,
  },
  activeTabText: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.onSurface,
  },
  activeTabIndicator: {
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    width: 32,
    marginTop: 4,
  },
  inactiveTabText: {
    fontSize: 28,
    fontWeight: "700",
    color: "rgba(93, 63, 61, 0.4)",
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
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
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
    fontSize: 18,
    fontWeight: "700",
  },
  cardSubtitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 120 : 90,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.onSurface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.onSurface,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  // Filter Empty State
  emptyFilterState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
    paddingHorizontal: 32,
  },
  emptyFilterText: {
    textAlign: "center",
    fontSize: 16,
    color: "rgba(30,25,41,0.6)",
    marginVertical: 16,
    lineHeight: 24,
  },
  clearFilterBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
  },
  clearFilterBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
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
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.onSurface,
  },
  filterRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterValue: {
    fontSize: 16,
    color: "rgba(0,0,0,0.5)",
  },
  filterDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  expandedOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingBottom: 16,
  },
  expandedOptionsVertical: {
    flexDirection: "column",
    gap: 12,
    paddingBottom: 16,
  },
  optionPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 999,
  },
  optionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "rgba(0,0,0,0.6)",
  },
  optionTextActive: {
    color: Colors.primary,
    fontWeight: "700",
  },
  locationInput: {
    height: 48,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 12,
    paddingHorizontal: 16,
    color: Colors.onSurface,
    fontSize: 14,
  },
  filterActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  clearFilterBtnSecondary: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
  },
  clearFilterBtnTextSecondary: {
    color: Colors.onSurface,
    fontSize: 16,
    fontWeight: "700",
  },
  applyBtn: {
    flex: 2,
    backgroundColor: "#111",
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
  },
  applyBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  // Notifications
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
  // Search Modal
  fullScreenModal: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  searchHeaderArea: {
    backgroundColor: "rgba(254, 247, 255, 0.95)",
  },
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 999,
    height: 44,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: Colors.onSurface,
  },
  searchResultsContainer: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: "rgba(0,0,0,0.4)",
  },
  cardLikeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardLikeBtnActive: {
    backgroundColor: Colors.primary,
  },
});

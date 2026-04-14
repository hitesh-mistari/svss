import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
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
import { CHATS, PROFILES } from "../../constants/DummyData";

export default function DetailedChatView() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const initialChat = CHATS.find((c) => c.id === id);
  const targetUser = PROFILES.find((p) => p.id === initialChat?.userId);

  const [messages, setMessages] = useState(initialChat?.messages || []);
  const [inputText, setInputText] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  if (!initialChat || !targetUser) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Chat not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleSendMessage = () => {
    if (inputText.trim() === "") return;
    const newMsg = {
      id: Date.now().toString(),
      text: inputText,
      sender: "me",
      time: "Now",
      isRead: false,
    };
    setMessages([...messages, newMsg]);
    setInputText("");
  };

  const handleDeleteMessage = () => {
    if (selectedMessage) {
      setMessages(messages.filter((m: any) => m.id !== selectedMessage.id));
      setSelectedMessage(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => router.back()} style={styles.headerIcon}>
              <Ionicons name="arrow-back" size={24} color={Colors.onSurface} />
            </Pressable>
            <Pressable
              style={styles.headerUserArea}
              onPress={() =>
                router.push(`/user/${targetUser.id}?isMatch=true` as any)
              }
            >
              <Image
                source={{ uri: targetUser.image }}
                style={styles.headerAvatar}
              />
              <View>
                <Text style={styles.headerName}>{targetUser.name}</Text>
                {targetUser.isOnline ? (
                  <Text style={styles.onlineStatus}>Online now</Text>
                ) : (
                  <Text style={styles.offlineStatus}>Offline</Text>
                )}
              </View>
            </Pressable>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              style={styles.headerIcon}
              onPress={() =>
                Alert.alert("Voice Call", "Voice calling coming soon.")
              }
            >
              <Ionicons name="call-outline" size={24} color={Colors.primary} />
            </Pressable>
            <Pressable
              style={styles.headerIcon}
              onPress={() =>
                Alert.alert("Video Call", "Video calling coming soon.")
              }
            >
              <Ionicons
                name="videocam-outline"
                size={24}
                color={Colors.primary}
              />
            </Pressable>
            <Pressable
              style={styles.headerIcon}
              onPress={() => setShowOptionsMenu(true)}
            >
              <Ionicons
                name="ellipsis-vertical"
                size={22}
                color={Colors.onSurface}
              />
            </Pressable>
          </View>
        </View>

        {/* Chat Body */}
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.chatScroll}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg: any) => {
            const isMe = msg.sender === "me";
            return (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  isMe ? styles.messageRowMe : styles.messageRowThem,
                ]}
              >
                {!isMe && (
                  <Image
                    source={{ uri: targetUser.image }}
                    style={styles.msgAvatar}
                  />
                )}
                <Pressable
                  style={[
                    styles.messageBubble,
                    isMe ? styles.messageBubbleMe : styles.messageBubbleThem,
                  ]}
                  onLongPress={() => {
                    if (isMe) setSelectedMessage(msg);
                  }}
                  delayLongPress={300}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isMe ? styles.messageTextMe : styles.messageTextThem,
                    ]}
                  >
                    {msg.text}
                  </Text>
                  <View style={styles.messageFooter}>
                    <Text
                      style={[
                        styles.messageTime,
                        isMe ? styles.messageTimeMe : styles.messageTimeThem,
                      ]}
                    >
                      {msg.time}
                    </Text>
                    {isMe && (
                      <Ionicons
                        name={msg.isRead ? "checkmark-done" : "checkmark"}
                        size={14}
                        color={msg.isRead ? "#fff" : "rgba(255,255,255,0.7)"}
                        style={styles.messageReadIcon}
                      />
                    )}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>

        {/* Input Box */}
        <View style={styles.inputContainer}>
          <Pressable style={styles.attachBtn}>
            <Ionicons name="add" size={28} color={Colors.secondary} />
          </Pressable>
          <TextInput
            style={styles.textInput}
            placeholder="Type a message..."
            placeholderTextColor="rgba(93, 63, 61, 0.5)"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          {inputText.trim().length > 0 ? (
            <Pressable style={styles.sendBtn} onPress={handleSendMessage}>
              <Ionicons name="send" size={20} color="#fff" />
            </Pressable>
          ) : (
            <Pressable style={styles.micBtn}>
              <Ionicons name="mic-outline" size={24} color={Colors.primary} />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* 3-Dot Options Modal */}
      <Modal visible={showOptionsMenu} transparent animationType="fade">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowOptionsMenu(false)}
        >
          <View style={styles.optionsMenu}>
            <Pressable style={styles.menuItem}>
              <Ionicons
                name="search-outline"
                size={20}
                color={Colors.onSurface}
                style={styles.menuIcon}
              />
              <Text style={styles.menuText}>Search in chat</Text>
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable style={styles.menuItem}>
              <Ionicons
                name="notifications-off-outline"
                size={20}
                color={Colors.onSurface}
                style={styles.menuIcon}
              />
              <Text style={styles.menuText}>Mute notifications</Text>
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMessages([]);
                setShowOptionsMenu(false);
              }}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color="#ef4444"
                style={styles.menuIcon}
              />
              <Text style={[styles.menuText, { color: "#ef4444" }]}>
                Clear chat
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Long Press Message Action Modal */}
      <Modal visible={!!selectedMessage} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlayBottom}
          onPress={() => setSelectedMessage(null)}
        >
          <Pressable
            style={styles.actionSheet}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Message Options</Text>
            <View style={styles.sheetGrid}>
              <Pressable style={styles.sheetGridItem}>
                <View
                  style={[
                    styles.sheetIconBg,
                    { backgroundColor: Colors.surfaceContainerHigh },
                  ]}
                >
                  <Ionicons
                    name="arrow-undo-outline"
                    size={24}
                    color={Colors.onSurface}
                  />
                </View>
                <Text style={styles.sheetIconText}>Reply</Text>
              </Pressable>
              <Pressable style={styles.sheetGridItem}>
                <View
                  style={[
                    styles.sheetIconBg,
                    { backgroundColor: Colors.surfaceContainerHigh },
                  ]}
                >
                  <Ionicons
                    name="copy-outline"
                    size={24}
                    color={Colors.onSurface}
                  />
                </View>
                <Text style={styles.sheetIconText}>Copy</Text>
              </Pressable>
              <Pressable style={styles.sheetGridItem}>
                <View
                  style={[
                    styles.sheetIconBg,
                    { backgroundColor: Colors.surfaceContainerHigh },
                  ]}
                >
                  <Ionicons
                    name="arrow-redo-outline"
                    size={24}
                    color={Colors.onSurface}
                  />
                </View>
                <Text style={styles.sheetIconText}>Forward</Text>
              </Pressable>
              <Pressable style={styles.sheetGridItem}>
                <View
                  style={[
                    styles.sheetIconBg,
                    { backgroundColor: Colors.surfaceContainerHigh },
                  ]}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={24}
                    color={Colors.onSurface}
                  />
                </View>
                <Text style={styles.sheetIconText}>Edit</Text>
              </Pressable>
              <Pressable
                style={styles.sheetGridItem}
                onPress={handleDeleteMessage}
              >
                <View
                  style={[
                    styles.sheetIconBg,
                    { backgroundColor: "rgba(239, 68, 68, 0.1)" },
                  ]}
                >
                  <Ionicons name="trash-outline" size={24} color="#ef4444" />
                </View>
                <Text style={[styles.sheetIconText, { color: "#ef4444" }]}>
                  Delete
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.surface },
  keyboardContainer: { flex: 1 },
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
  backBtnText: { color: "#fff", fontWeight: "600" },
  header: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  headerIcon: { padding: 6, marginRight: 8 },
  headerUserArea: { flexDirection: "row", alignItems: "center", flex: 1 },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  headerName: { fontSize: 16, fontWeight: "700", color: Colors.onSurface },
  onlineStatus: { fontSize: 12, color: "#22c55e", fontWeight: "500" },
  offlineStatus: { fontSize: 12, color: "rgba(0,0,0,0.4)" },
  headerRight: { flexDirection: "row", alignItems: "center" },
  chatScroll: { padding: 16, paddingBottom: 24, gap: 16 },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  messageRowThem: { justifyContent: "flex-start" },
  messageRowMe: { justifyContent: "flex-end" },
  msgAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  messageBubble: {
    maxWidth: "75%",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  messageBubbleThem: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 4,
  },
  messageBubbleMe: {
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
  },
  messageText: { fontSize: 15, lineHeight: 22 },
  messageTextThem: { color: Colors.onSurface },
  messageTextMe: { color: "#fff" },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 4,
    gap: 4,
  },
  messageTime: { fontSize: 10 },
  messageTimeThem: { color: "rgba(93, 63, 61, 0.5)" },
  messageTimeMe: { color: "rgba(255,255,255,0.7)" },
  messageReadIcon: { marginLeft: 2 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  attachBtn: { padding: 8, marginRight: 4 },
  textInput: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    maxHeight: 100,
    color: Colors.onSurface,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  micBtn: { padding: 8, marginLeft: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0)" },
  optionsMenu: {
    position: "absolute",
    top: 60,
    right: 16,
    width: 220,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuIcon: { marginRight: 12 },
  menuText: { fontSize: 16, color: Colors.onSurface, fontWeight: "500" },
  menuDivider: { height: 1, backgroundColor: "rgba(0,0,0,0.05)" },
  modalOverlayBottom: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  actionSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.onSurface,
    marginBottom: 24,
    textAlign: "center",
  },
  sheetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
  },
  sheetGridItem: { alignItems: "center", width: "30%", marginBottom: 16 },
  sheetIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  sheetIconText: { fontSize: 12, fontWeight: "600", color: Colors.onSurface },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Platform, TextInput } from 'react-native';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PROFILES, CHATS } from '../../constants/DummyData';
import { useRouter } from 'expo-router';

export default function ChatsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  // Filter Online Friends (Previous chats who are online)
  const chatProfileIds = CHATS.map(c => c.userId);
  const onlineFriends = PROFILES.filter(p => chatProfileIds.includes(p.id) && p.isOnline);

  // Handle Search Filtering
  const filteredChats = CHATS.filter(chat => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const user = PROFILES.find(p => p.id === chat.userId);
    const hasMatchingName = user?.name.toLowerCase().includes(query);
    const hasMatchingMsg = chat.messages.some(m => m.text.toLowerCase().includes(query));
    return hasMatchingName || hasMatchingMsg;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Messages</Text>
        </View>
        <Pressable style={styles.iconButton} onPress={() => setIsSearchActive(!isSearchActive)}>
          <Ionicons name={isSearchActive ? "close" : "search"} size={24} color={Colors.primary} />
        </Pressable>
      </View>

      {isSearchActive && (
        <View style={styles.searchBarContainer}>
          <Ionicons name="search" size={20} color="rgba(93, 63, 61, 0.5)" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search names or messages (e.g. 'I love you')"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            autoCapitalize="none"
          />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Online Friends */}
        {!searchQuery && (
          <View style={styles.matchesSection}>
            <Text style={styles.sectionTitle}>Online Friends</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.matchesScroll}>
              {onlineFriends.map((p) => {
                const targetChat = CHATS.find(c => c.userId === p.id);
                return (
                  <Pressable 
                    key={p.id} 
                    style={styles.matchItem}
                    onPress={() => targetChat && router.push(`/chat/${targetChat.id}` as any)}
                  >
                    <View style={styles.matchImageContainer}>
                      <Image source={{ uri: p.image }} style={styles.matchImage} />
                      <View style={styles.onlineDot} />
                    </View>
                    <Text style={styles.matchName}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Recent Chats */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent</Text>
          
          {filteredChats.length === 0 ? (
            <Text style={styles.emptySearchText}>No chats or messages found.</Text>
          ) : (
            filteredChats.map((chat) => {
              const user = PROFILES.find(p => p.id === chat.userId);
              if (!user) return null;

              return (
                <Pressable 
                  key={chat.id} 
                  style={styles.chatItem}
                  onPress={() => router.push(`/chat/${chat.id}` as any)}
                >
                  <View style={styles.chatImageContainer}>
                    <Image source={{ uri: user.image }} style={styles.chatImage} />
                    {user.isOnline && <View style={styles.chatOnlineBadge} />}
                  </View>
                  
                  <View style={styles.chatContent}>
                    <View style={styles.chatHeader}>
                      <Text style={[styles.chatName, chat.unreadCount > 0 && styles.chatNameUnread]}>
                        {user.name}
                      </Text>
                      <Text style={[styles.chatTime, chat.unreadCount > 0 && styles.chatTimeUnread]}>
                        {chat.lastTime}
                      </Text>
                    </View>
                    <Text 
                      style={[styles.chatMessage, chat.unreadCount > 0 && styles.chatMessageUnread]}
                      numberOfLines={1}
                    >
                      {chat.lastMessage}
                    </Text>
                  </View>

                  {chat.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadCount}>{chat.unreadCount}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(254, 247, 255, 0.95)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.onSurface,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    paddingHorizontal: 16,
    height: 48,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.onSurface,
  },
  scrollContent: {
    paddingBottom: 120, // Tab bar padding
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onSurface,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  matchesSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  matchesScroll: {
    paddingHorizontal: 20,
    gap: 16,
  },
  matchItem: {
    alignItems: 'center',
    width: 72,
  },
  matchImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  matchImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 3,
    borderColor: Colors.primary, // highlighted border
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  matchName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  recentSection: {
    marginTop: 16,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  chatImageContainer: {
    position: 'relative',
    marginRight: 16,
  },
  chatImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.surfaceContainerHighest,
  },
  chatOnlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  chatContent: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  chatNameUnread: {
    fontWeight: '800',
  },
  chatTime: {
    fontSize: 12,
    color: 'rgba(93, 63, 61, 0.6)',
  },
  chatTimeUnread: {
    color: Colors.primary,
    fontWeight: '600',
  },
  chatMessage: {
    fontSize: 14,
    color: 'rgba(93, 63, 61, 0.8)',
    lineHeight: 20,
  },
  chatMessageUnread: {
    color: Colors.onSurface,
    fontWeight: '600',
  },
  unreadBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  emptySearchText: {
    paddingHorizontal: 20,
    color: 'rgba(93, 63, 61, 0.5)',
    fontStyle: 'italic',
  }
});

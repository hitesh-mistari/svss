import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Platform, Modal, Alert } from 'react-native';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { CURRENT_USER } from '../../constants/DummyData';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showPostPicker, setShowPostPicker] = useState(false);
  
  const [userData, setUserData] = useState<any>(null);
  const [posts, setPosts] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState('https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop');

  useFocusEffect(
    useCallback(() => {
      // Fetch data locally silently whenever this screen is active!
      const fetchData = async () => {
        let uid = await AsyncStorage.getItem('@matrimony_user_id');
        if (!uid) return;
        const { data, error } = await supabase.from('profiles').select('name, age, job').eq('user_id', uid).single();
        if (data) setUserData(data);
      };
      
      fetchData();
    }, [])
  );

  const simulateUpdateImage = () => {
    setProfileImage('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop');
    setShowImagePicker(false);
  };

  const simulateAddPost = () => {
    setPosts(['https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=400&auto=format&fit=crop', ...posts]);
    setShowPostPicker(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <Pressable style={styles.iconButton} onPress={() => router.push('/settings' as any)}>
          <Ionicons name="settings-outline" size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* User Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: profileImage }}
              style={styles.avatar} 
            />
            <Pressable style={styles.editAvatarBtn} onPress={() => setShowImagePicker(true)}>
              <Ionicons name="camera" size={16} color="#fff" />
            </Pressable>
          </View>
          
          <Text style={styles.name}>{userData?.name || 'Curator User'}, {userData?.age || 24}</Text>
          <Text style={styles.job}>{userData?.job || 'Your profession here'}</Text>
          
          <Pressable style={styles.editBtn} onPress={() => router.push('/profile-edit' as any)}>
            <Text style={styles.editBtnText}>✏️ Edit Profile</Text>
          </Pressable>
        </View>

        {/* Completion Status */}
        <View style={styles.completionSection}>
          <View style={styles.completionHeader}>
            <Text style={styles.completionTitle}>Profile Completion</Text>
            <Text style={styles.completionPercent}>80%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: '80%' }]} />
          </View>
          <Text style={styles.completionText}>Add your work history to get more matches!</Text>
        </View>

        {/* Premium Upgrade */}
        <Pressable style={styles.upgradeSection}>
          <View style={styles.upgradeIconBg}>
            <Ionicons name="star" size={24} color={Colors.surface} />
          </View>
          <View style={styles.upgradeContent}>
            <Text style={styles.upgradeTitle}>Get Curator Premium</Text>
            <Text style={styles.upgradeDesc}>See who likes you, unlimited likes & more</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.primary} />
        </Pressable>

        {/* Posts Gallery */}
        <View style={styles.postsSection}>
          <View style={styles.postsHeader}>
            <Text style={styles.postsTitle}>Posts & Gallery</Text>
            <Text style={styles.postsCount}>{posts.length} photos</Text>
          </View>
          
          <View style={styles.postsGrid}>
            {posts.map((imgUri, index) => (
              <View key={index} style={styles.postSquare}>
                <Image source={{ uri: imgUri }} style={styles.postImage} />
              </View>
            ))}
            {posts.length === 0 && (
              <Text style={styles.noPostsText}>No posts yet. Add some photos to show your personality!</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Add Post Button */}
      <Pressable style={styles.fab} onPress={() => setShowPostPicker(true)}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>

      {/* Profile Image Picker Modal */}
      <Modal visible={showImagePicker} transparent animationType="slide">
        <Pressable style={styles.modalOverlayBottom} onPress={() => setShowImagePicker(false)}>
          <Pressable style={styles.actionSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Change Profile Photo</Text>
            <View style={styles.sheetOptions}>
              <Pressable style={styles.sheetOptionBtn} onPress={simulateUpdateImage}>
                <Ionicons name="camera-outline" size={24} color={Colors.primary} />
                <Text style={styles.sheetOptionText}>Take Photo</Text>
              </Pressable>
              <Pressable style={styles.sheetOptionBtn} onPress={simulateUpdateImage}>
                <Ionicons name="image-outline" size={24} color={Colors.primary} />
                <Text style={styles.sheetOptionText}>Choose from Gallery</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add Post Modal */}
      <Modal visible={showPostPicker} transparent animationType="slide">
        <Pressable style={styles.modalOverlayBottom} onPress={() => setShowPostPicker(false)}>
          <Pressable style={styles.actionSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Create New Post</Text>
            <View style={styles.sheetOptions}>
              <Pressable style={styles.sheetOptionBtn} onPress={simulateAddPost}>
                <Ionicons name="camera-outline" size={24} color={Colors.onSurface} />
                <Text style={[styles.sheetOptionText, {color: Colors.onSurface}]}>Take Photo</Text>
              </Pressable>
              <Pressable style={styles.sheetOptionBtn} onPress={simulateAddPost}>
                <Ionicons name="images-outline" size={24} color={Colors.onSurface} />
                <Text style={[styles.sheetOptionText, {color: Colors.onSurface}]}>Choose from Gallery</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(254, 247, 255, 0.9)',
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 150, // plenty of space for FAB + tab bar
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 4,
    borderColor: '#fff',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.onSurface,
    marginBottom: 4,
  },
  job: {
    fontSize: 16,
    color: 'rgba(93, 63, 61, 0.7)',
    marginBottom: 16,
  },
  editBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  completionSection: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  completionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  completionPercent: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(231, 188, 185, 0.3)',
    borderRadius: 4,
    marginBottom: 12,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  completionText: {
    fontSize: 12,
    color: 'rgba(93, 63, 61, 0.7)',
    lineHeight: 18,
  },
  upgradeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(231, 188, 185, 0.3)',
    marginBottom: 32,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  upgradeIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  upgradeContent: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.secondary,
    marginBottom: 2,
  },
  upgradeDesc: {
    fontSize: 12,
    color: 'rgba(30, 25, 41, 0.6)',
  },
  postsSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(231, 188, 185, 0.15)',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  postsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  postsTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onSurface,
  },
  postsCount: {
    fontSize: 14,
    color: 'rgba(93, 63, 61, 0.6)',
  },
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  postSquare: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceContainerHighest,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  noPostsText: {
    color: 'rgba(0,0,0,0.5)',
    fontStyle: 'italic',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 120 : 90,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.onSurface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.onSurface,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  modalOverlayBottom: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  actionSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onSurface,
    marginBottom: 24,
    textAlign: 'center',
  },
  sheetOptions: {
    gap: 12,
  },
  sheetOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLow,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  sheetOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  }
});

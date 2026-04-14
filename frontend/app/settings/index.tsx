import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from 'react-native';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsIndex() {
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const SETTING_ITEMS = [
    { title: 'Basic Info', icon: 'person-outline', route: '/settings/basic-info' },
    { title: 'Account', icon: 'shield-checkmark-outline', route: '/settings/account' },
    { title: 'Personalize Your Experience', icon: 'color-wand-outline', route: '/settings/survey' },
    { title: 'Get Help', icon: 'chatbubbles-outline', route: '/settings/help' },
    { title: 'About', icon: 'information-circle-outline', route: '/settings/about' },
    { title: 'Blocked Users', icon: 'ban-outline', route: '/settings/blocked' },
  ];

  const handleLogout = async () => {
    setShowLogoutModal(false);
    await supabase.auth.signOut();
    await AsyncStorage.removeItem('@matrimony_user_id');
    router.replace('/'); 
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color={Colors.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {SETTING_ITEMS.map((item, idx) => (
          <Pressable 
            key={idx} 
            style={styles.settingItem} 
            onPress={() => router.push(item.route as any)}
          >
            <View style={styles.settingItemLeft}>
              <Ionicons name={item.icon as any} size={24} color={Colors.primary} style={styles.settingIcon} />
              <Text style={styles.settingText}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(0,0,0,0.3)" />
          </Pressable>
        ))}

        <View style={styles.divider} />

        <Pressable style={styles.logoutItem} onPress={() => setShowLogoutModal(true)}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" style={styles.settingIcon} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
        
        <Text style={styles.versionText}>Curator App v1.0.0</Text>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal visible={showLogoutModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning-outline" size={48} color="#ef4444" style={{ marginBottom: 16 }} />
            <Text style={styles.modalTitle}>Log Out</Text>
            <Text style={styles.modalDesc}>Are you sure you want to log out of your Curator account?</Text>
            
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.confirmBtn} onPress={handleLogout}>
                <Text style={styles.confirmBtnText}>Yes, Log Out</Text>
              </Pressable>
            </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.onSurface,
  },
  scrollContent: {
    paddingTop: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 18,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.02)',
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 16,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  divider: {
    height: 24,
    backgroundColor: Colors.surface,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.02)',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ef4444',
  },
  versionText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 12,
    color: 'rgba(0,0,0,0.3)',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.onSurface,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    color: 'rgba(0,0,0,0.6)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 999,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontWeight: '700',
    color: Colors.onSurface,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#ef4444',
    borderRadius: 999,
    alignItems: 'center',
  },
  confirmBtnText: {
    fontWeight: '700',
    color: '#fff',
  }
});

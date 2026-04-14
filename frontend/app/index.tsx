import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        <View style={styles.topSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>Curator</Text>
          </View>
          <View style={styles.heroImagesContainer}>
            <View style={[styles.imageWrapper, styles.imageWrapperLeft]}>
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop",
                }}
                style={styles.image}
              />
            </View>
            <View style={[styles.imageWrapper, styles.imageWrapperRight]}>
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop",
                }}
                style={styles.image}
              />
            </View>
          </View>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.title}>Here's to dating with confidence</Text>

          <View style={styles.buttonContainer}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push("/auth/phone" as any)}
            >
              <Ionicons
                name="phone-portrait-outline"
                size={20}
                color="#fff"
                style={styles.buttonIcon}
              />
              <Text style={styles.primaryButtonText}>Continue with Phone</Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.push("/auth/email" as any)}
            >
              <Ionicons
                name="mail-outline"
                size={20}
                color={Colors.primary}
                style={styles.buttonIcon}
              />
              <Text style={styles.secondaryButtonText}>
                Continue with Email
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.push("/auth/google" as any)}
            >
              <Ionicons
                name="logo-google"
                size={20}
                color="#4285F4"
                style={styles.buttonIcon}
              />
              <Text style={styles.secondaryButtonText}>
                Continue with Google
              </Text>
            </Pressable>
          </View>

          <Text style={styles.termsText}>
            By continuing, you agree to our{" "}
            <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  decorCircle1: {
    position: "absolute",
    top: -50,
    left: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.surfaceContainerHighest,
    opacity: 0.5,
  },
  decorCircle2: {
    position: "absolute",
    bottom: 200,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: Colors.secondaryFixed,
    opacity: 0.4,
  },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: "space-between" },
  topSection: { alignItems: "center", gap: 40, marginTop: 20 },
  logoContainer: {
    backgroundColor: Colors.surfaceContainerLow,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    transform: [{ rotate: "-3deg" }],
  },
  logoText: {
    fontSize: 40,
    fontWeight: "900",
    fontStyle: "italic",
    color: Colors.primary,
  },
  heroImagesContainer: {
    width: "100%",
    height: 250,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  imageWrapper: {
    width: 150,
    height: 210,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerHigh,
    overflow: "hidden",
    borderWidth: 4,
    borderColor: Colors.surface,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  imageWrapperLeft: {
    position: "absolute",
    left: 20,
    transform: [{ rotate: "-3deg" }],
  },
  imageWrapperRight: {
    position: "absolute",
    right: 20,
    top: 40,
    transform: [{ rotate: "4deg" }],
  },
  image: { width: "100%", height: "100%" },
  bottomSection: { alignItems: "center", marginTop: 40, marginBottom: 20 },
  title: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    color: Colors.onSurface,
    lineHeight: 38,
    marginBottom: 30,
  },
  buttonContainer: { width: "100%", gap: 12 },
  primaryButton: {
    backgroundColor: Colors.primary,
    width: "100%",
    paddingVertical: 16,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  secondaryButton: {
    backgroundColor: Colors.surfaceContainer,
    width: "100%",
    paddingVertical: 16,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(231, 188, 185, 0.3)",
  },
  secondaryButtonText: {
    color: Colors.onSurface,
    fontSize: 16,
    fontWeight: "500",
  },
  buttonIcon: { marginRight: 12 },
  termsText: {
    marginTop: 24,
    fontSize: 12,
    textAlign: "center",
    color: "#926e6c",
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  termsLink: {
    fontWeight: "600",
    color: "rgba(30, 25, 41, 0.7)",
    textDecorationLine: "underline",
  },
});

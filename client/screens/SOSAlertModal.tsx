import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Pressable, Platform, Linking, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import * as SMS from "expo-sms";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getEmergencyContacts, EmergencyContact } from "@/lib/storage";

const COUNTDOWN_SECONDS = 5;

export default function SOSAlertModal() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);
  const progressWidth = useSharedValue(100);

  useEffect(() => {
    loadData();
    startCountdown();
    startAnimations();

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  const loadData = async () => {
    try {
      if (user) {
        const userContacts = await getEmergencyContacts(user.id);
        setContacts(userContacts);
      }
      
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(loc);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const startCountdown = () => {
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
          }
          sendAlert();
          return 0;
        }
        
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        
        return prev - 1;
      });
    }, 1000);
  };

  const startAnimations = () => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 500, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 500, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );

    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 500 }),
        withTiming(0.5, { duration: 500 })
      ),
      -1,
      false
    );

    progressWidth.value = withTiming(0, {
      duration: COUNTDOWN_SECONDS * 1000,
      easing: Easing.linear,
    });
  };

  const sendAlert = async () => {
    setIsSending(true);
    
    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    const locationString = location
      ? `https://maps.google.com/?q=${location.coords.latitude},${location.coords.longitude}`
      : "Location unavailable";

    const message = `EMERGENCY ALERT from ${user?.displayName || "SafeHer User"}!\n\nI need help immediately!\n\nMy location: ${locationString}\n\nThis is an automated SOS alert sent via SafeHer app.`;

    if (contacts.length > 0) {
      const isAvailable = await SMS.isAvailableAsync();
      
      if (isAvailable && Platform.OS !== "web") {
        const phoneNumbers = contacts.map(c => c.phone);
        try {
          await SMS.sendSMSAsync(phoneNumbers, message);
        } catch (error) {
          console.log("SMS sending cancelled or failed:", error);
        }
      }
    }

    setIsSending(false);
    setIsSent(true);

    if (Platform.OS !== "web") {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    setTimeout(() => {
      navigation.goBack();
    }, 2000);
  };

  const handleCancel = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    navigation.goBack();
  };

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const callEmergency = () => {
    Linking.openURL("tel:911");
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: theme.error }]}>
      <View style={[styles.content, { paddingTop: insets.top + Spacing.xl }]}>
        {!isSent && (
          <Pressable
            onPress={handleCancel}
            style={({ pressed }) => [
              styles.cancelButton,
              { 
                backgroundColor: "rgba(255,255,255,0.2)",
                opacity: pressed ? 0.7 : 1,
              }
            ]}
          >
            <Feather name="x" size={24} color="#FFFFFF" />
            <ThemedText type="body" style={styles.cancelText}>
              Cancel
            </ThemedText>
          </Pressable>
        )}

        <View style={styles.centerContent}>
          <View style={styles.alertCircleContainer}>
            <Animated.View style={[styles.pulseCircle, pulseAnimatedStyle]} />
            <View style={styles.alertCircle}>
              {isSent ? (
                <Feather name="check" size={64} color="#FFFFFF" />
              ) : isSending ? (
                <Feather name="send" size={48} color="#FFFFFF" />
              ) : (
                <ThemedText type="h1" style={styles.countdownText}>
                  {countdown}
                </ThemedText>
              )}
            </View>
          </View>

          <ThemedText type="h1" style={styles.title}>
            {isSent 
              ? "Alert Sent!" 
              : isSending 
                ? "Sending Alert..." 
                : "Sending SOS Alert"}
          </ThemedText>

          <ThemedText type="body" style={styles.subtitle}>
            {isSent
              ? "Your emergency contacts have been notified"
              : isSending
                ? "Notifying your emergency contacts"
                : "Tap Cancel to stop the alert"}
          </ThemedText>

          {!isSent && !isSending && (
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressBar, progressAnimatedStyle]} />
              </View>
            </View>
          )}
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
          {location && (
            <View style={styles.locationInfo}>
              <Feather name="map-pin" size={16} color="rgba(255,255,255,0.8)" />
              <ThemedText type="small" style={styles.locationText}>
                {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
              </ThemedText>
            </View>
          )}

          {contacts.length > 0 && (
            <View style={styles.contactsInfo}>
              <ThemedText type="small" style={styles.contactsLabel}>
                Alerting {contacts.length} contact{contacts.length > 1 ? "s" : ""}:
              </ThemedText>
              <View style={styles.contactsList}>
                {contacts.slice(0, 3).map((contact, index) => (
                  <View key={contact.id} style={styles.contactChip}>
                    <ThemedText type="small" style={styles.contactName}>
                      {contact.name}
                    </ThemedText>
                  </View>
                ))}
                {contacts.length > 3 && (
                  <ThemedText type="small" style={styles.moreContacts}>
                    +{contacts.length - 3} more
                  </ThemedText>
                )}
              </View>
            </View>
          )}

          <Pressable
            onPress={callEmergency}
            style={({ pressed }) => [
              styles.emergencyButton,
              { opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Feather name="phone" size={20} color="#FFFFFF" />
            <ThemedText type="body" style={styles.emergencyButtonText}>
              Call Emergency Services (911)
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  cancelText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  alertCircleContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing["3xl"],
  },
  pulseCircle: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  alertCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  countdownText: {
    color: "#FFFFFF",
    fontSize: 64,
    fontWeight: "700",
  },
  title: {
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  subtitle: {
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
  },
  progressContainer: {
    width: "80%",
    marginTop: Spacing["3xl"],
  },
  progressTrack: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
  },
  footer: {
    alignItems: "center",
    gap: Spacing.lg,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  locationText: {
    color: "rgba(255,255,255,0.8)",
  },
  contactsInfo: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  contactsLabel: {
    color: "rgba(255,255,255,0.7)",
  },
  contactsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  contactChip: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  contactName: {
    color: "#FFFFFF",
  },
  moreContacts: {
    color: "rgba(255,255,255,0.7)",
    alignSelf: "center",
  },
  emergencyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  emergencyButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

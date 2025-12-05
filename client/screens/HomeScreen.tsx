import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Pressable, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  WithSpringConfig,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius, Shadows, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getEmergencyContacts, saveLocation, EmergencyContact } from "@/lib/storage";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.5,
  stiffness: 200,
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isTracking, setIsTracking] = useState(false);

  const sosScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.3);

  useEffect(() => {
    pulseOpacity.value = withRepeat(
      withSequence(
        withSpring(0.6, { duration: 1000 }),
        withSpring(0.3, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const loadContacts = useCallback(async () => {
    if (user) {
      const userContacts = await getEmergencyContacts(user.id);
      setContacts(userContacts);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [loadContacts])
  );

  useEffect(() => {
    checkAndRequestLocation();
  }, []);

  const checkAndRequestLocation = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    
    if (status === "granted") {
      setLocationPermission(true);
      startLocationTracking();
    } else {
      setLocationPermission(false);
    }
  };

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status === "granted");
    
    if (status === "granted") {
      startLocationTracking();
    }
  };

  const startLocationTracking = async () => {
    try {
      setIsTracking(true);
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(loc);
      saveLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        timestamp: loc.timestamp,
      });
    } catch (error) {
      console.error("Error getting location:", error);
    }
  };

  const handleSOSPress = async () => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    navigation.navigate("SOSAlert");
  };

  const sosAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sosScale.value }],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: 1.3 }],
  }));

  const handleSosPressIn = () => {
    sosScale.value = withSpring(0.95, springConfig);
  };

  const handleSosPressOut = () => {
    sosScale.value = withSpring(1, springConfig);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const formatCoordinate = (value: number, isLatitude: boolean): string => {
    const direction = isLatitude 
      ? (value >= 0 ? "N" : "S")
      : (value >= 0 ? "E" : "W");
    return `${Math.abs(value).toFixed(6)}° ${direction}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing["5xl"] + 80,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greeting}>
          <ThemedText type="h2">
            {getGreeting()}, {user?.displayName?.split(" ")[0]}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Stay safe today
          </ThemedText>
        </View>

        <Card elevation={1} style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <View style={[styles.statusDot, { 
              backgroundColor: isTracking ? theme.success : theme.warning 
            }]} />
            <ThemedText type="h4">
              {isTracking ? "Location Active" : "Location Pending"}
            </ThemedText>
          </View>

          {locationPermission === false ? (
            <View style={styles.permissionRequest}>
              <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
                Enable location to use emergency features
              </ThemedText>
              <Pressable
                onPress={requestLocationPermission}
                style={({ pressed }) => [
                  styles.enableButton,
                  { 
                    backgroundColor: theme.primary,
                    opacity: pressed ? 0.8 : 1,
                  }
                ]}
              >
                <Feather name="map-pin" size={16} color="#FFFFFF" />
                <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                  Enable Location
                </ThemedText>
              </Pressable>
            </View>
          ) : location ? (
            <View style={styles.coordinates}>
              <View style={styles.coordinateRow}>
                <Feather name="navigation" size={16} color={theme.primary} />
                <ThemedText type="body" style={styles.coordinateText}>
                  {formatCoordinate(location.coords.latitude, true)}
                </ThemedText>
              </View>
              <View style={styles.coordinateRow}>
                <Feather name="navigation" size={16} color={theme.primary} style={{ transform: [{ rotate: "90deg" }] }} />
                <ThemedText type="body" style={styles.coordinateText}>
                  {formatCoordinate(location.coords.longitude, false)}
                </ThemedText>
              </View>
            </View>
          ) : (
            <View style={styles.loadingLocation}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Getting your location...
              </ThemedText>
            </View>
          )}
        </Card>

        <Card elevation={1} style={styles.contactsCard}>
          <View style={styles.contactsHeader}>
            <ThemedText type="h4">Emergency Contacts</ThemedText>
            <Pressable
              onPress={() => navigation.navigate("AddContact")}
              hitSlop={8}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Feather name="plus" size={20} color={theme.primary} />
            </Pressable>
          </View>
          
          {contacts.length === 0 ? (
            <Pressable
              onPress={() => navigation.navigate("AddContact")}
              style={({ pressed }) => [
                styles.addContactPrompt,
                { 
                  borderColor: theme.border,
                  opacity: pressed ? 0.7 : 1,
                }
              ]}
            >
              <Feather name="user-plus" size={24} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Add your first emergency contact
              </ThemedText>
            </Pressable>
          ) : (
            <View style={styles.contactsList}>
              {contacts.slice(0, 4).map((contact) => (
                <View 
                  key={contact.id} 
                  style={[styles.contactBubble, { backgroundColor: theme.primaryLight }]}
                >
                  <ThemedText type="h4" style={{ color: theme.primary }}>
                    {contact.name.charAt(0).toUpperCase()}
                  </ThemedText>
                </View>
              ))}
              {contacts.length > 4 && (
                <View style={[styles.contactBubble, { backgroundColor: theme.backgroundSecondary }]}>
                  <ThemedText type="small" style={{ color: theme.text }}>
                    +{contacts.length - 4}
                  </ThemedText>
                </View>
              )}
            </View>
          )}
        </Card>

        <Card elevation={1} style={styles.quickActions}>
          <ThemedText type="h4" style={styles.quickActionsTitle}>
            Quick Actions
          </ThemedText>
          <View style={styles.actionsGrid}>
            <Pressable
              onPress={() => navigation.navigate("ChannelDetail", { channelId: "1", channelName: "Safety First" })}
              style={({ pressed }) => [
                styles.actionItem,
                { 
                  backgroundColor: theme.backgroundSecondary,
                  opacity: pressed ? 0.7 : 1,
                }
              ]}
            >
              <Feather name="message-circle" size={24} color={theme.primary} />
              <ThemedText type="small" style={styles.actionLabel}>Community</ThemedText>
            </Pressable>
            
            <Pressable
              onPress={() => {
                if (navigation.getState().routes[0].name === "Main") {
                  const mainRoute = navigation.getState().routes[0];
                }
              }}
              style={({ pressed }) => [
                styles.actionItem,
                { 
                  backgroundColor: theme.backgroundSecondary,
                  opacity: pressed ? 0.7 : 1,
                }
              ]}
            >
              <Feather name="book-open" size={24} color={theme.primary} />
              <ThemedText type="small" style={styles.actionLabel}>Safety Tips</ThemedText>
            </Pressable>
            
            <Pressable
              style={({ pressed }) => [
                styles.actionItem,
                { 
                  backgroundColor: theme.backgroundSecondary,
                  opacity: pressed ? 0.7 : 1,
                }
              ]}
            >
              <Feather name="phone" size={24} color={theme.primary} />
              <ThemedText type="small" style={styles.actionLabel}>Emergency</ThemedText>
            </Pressable>
            
            <Pressable
              style={({ pressed }) => [
                styles.actionItem,
                { 
                  backgroundColor: theme.backgroundSecondary,
                  opacity: pressed ? 0.7 : 1,
                }
              ]}
            >
              <Feather name="share-2" size={24} color={theme.primary} />
              <ThemedText type="small" style={styles.actionLabel}>Share</ThemedText>
            </Pressable>
          </View>
        </Card>
      </ScrollView>

      <View style={[styles.sosContainer, { bottom: tabBarHeight + Spacing.xl }]}>
        <Animated.View style={[styles.sosPulse, pulseAnimatedStyle, { backgroundColor: theme.primary }]} />
        <AnimatedPressable
          onPress={handleSOSPress}
          onPressIn={handleSosPressIn}
          onPressOut={handleSosPressOut}
          style={[
            styles.sosButton,
            sosAnimatedStyle,
            { backgroundColor: theme.primary },
            Shadows.sos,
          ]}
        >
          <ThemedText type="h3" style={styles.sosText}>SOS</ThemedText>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  greeting: {
    marginBottom: Spacing["2xl"],
  },
  locationCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  permissionRequest: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  enableButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  coordinates: {
    gap: Spacing.sm,
  },
  coordinateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  coordinateText: {
    fontVariant: ["tabular-nums"],
  },
  loadingLocation: {
    paddingVertical: Spacing.md,
  },
  contactsCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  contactsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  addContactPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: BorderRadius.sm,
  },
  contactsList: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  contactBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActions: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  quickActionsTitle: {
    marginBottom: Spacing.lg,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  actionItem: {
    width: "47%",
    alignItems: "center",
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  actionLabel: {
    textAlign: "center",
  },
  sosContainer: {
    position: "absolute",
    right: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  sosPulse: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  sosButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  sosText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

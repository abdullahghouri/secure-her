import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Pressable, Alert, FlatList, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getEmergencyContacts, deleteEmergencyContact, EmergencyContact } from "@/lib/storage";

const AVATAR_COLORS = ["#FF69B4", "#9C27B0", "#E91E63"];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { user, logout, updateUser } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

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

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Sign Out", 
          style: "destructive",
          onPress: logout,
        },
      ]
    );
  };

  const handleDeleteContact = (contact: EmergencyContact) => {
    Alert.alert(
      "Remove Contact",
      `Remove ${contact.name} from your emergency contacts?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          style: "destructive",
          onPress: async () => {
            if (user) {
              await deleteEmergencyContact(user.id, contact.id);
              loadContacts();
            }
          },
        },
      ]
    );
  };

  const handleAvatarChange = () => {
    if (user) {
      const nextIndex = (user.avatarIndex + 1) % 3;
      updateUser({ avatarIndex: nextIndex });
    }
  };

  const renderContact = ({ item }: { item: EmergencyContact }) => (
    <View style={styles.contactItem}>
      <View style={[styles.contactAvatar, { backgroundColor: theme.primaryLight }]}>
        <ThemedText type="h4" style={{ color: theme.primary }}>
          {item.name.charAt(0).toUpperCase()}
        </ThemedText>
      </View>
      <View style={styles.contactInfo}>
        <ThemedText type="h4">{item.name}</ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {item.phone}
        </ThemedText>
        {item.relationship && (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.relationship}
          </ThemedText>
        )}
      </View>
      <Pressable
        onPress={() => handleDeleteContact(item)}
        hitSlop={8}
        style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
      >
        <Feather name="x" size={20} color={theme.textSecondary} />
      </Pressable>
    </View>
  );

  const avatarColor = AVATAR_COLORS[user?.avatarIndex ?? 0];

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={[{ type: "header" }]}
      renderItem={() => (
        <View>
          <View style={styles.profileHeader}>
            <Pressable
              onPress={handleAvatarChange}
              style={({ pressed }) => [
                styles.avatarContainer,
                { backgroundColor: avatarColor, opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <ThemedText type="h1" style={styles.avatarText}>
                {user?.displayName?.charAt(0).toUpperCase() || "U"}
              </ThemedText>
              <View style={[styles.editBadge, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="edit-2" size={12} color={theme.text} />
              </View>
            </Pressable>
            <ThemedText type="h2" style={styles.displayName}>
              {user?.displayName}
            </ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {user?.email}
            </ThemedText>
          </View>

          <Card elevation={1} style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText type="h4">Emergency Contacts</ThemedText>
              <Pressable
                onPress={() => navigation.navigate("AddContact")}
                style={({ pressed }) => [
                  styles.addButton,
                  { 
                    backgroundColor: theme.primary,
                    opacity: pressed ? 0.8 : 1,
                  }
                ]}
              >
                <Feather name="plus" size={16} color="#FFFFFF" />
                <ThemedText type="small" style={styles.addButtonText}>
                  Add
                </ThemedText>
              </Pressable>
            </View>

            {contacts.length === 0 ? (
              <View style={styles.emptyContacts}>
                <Feather name="users" size={32} color={theme.textSecondary} />
                <ThemedText 
                  type="body" 
                  style={[styles.emptyText, { color: theme.textSecondary }]}
                >
                  No emergency contacts yet
                </ThemedText>
                <ThemedText 
                  type="small" 
                  style={{ color: theme.textSecondary, textAlign: "center" }}
                >
                  Add trusted people who will receive your SOS alerts
                </ThemedText>
              </View>
            ) : (
              <View style={styles.contactsList}>
                {contacts.map((contact) => (
                  <View key={contact.id}>
                    {renderContact({ item: contact })}
                  </View>
                ))}
              </View>
            )}
          </Card>

          <Card elevation={1} style={styles.section}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Settings
            </ThemedText>
            
            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                { opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <Feather name="bell" size={20} color={theme.text} />
              <ThemedText type="body" style={styles.settingsText}>
                Notifications
              </ThemedText>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                { opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <Feather name="map-pin" size={20} color={theme.text} />
              <ThemedText type="body" style={styles.settingsText}>
                Location Sharing
              </ThemedText>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                { opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <Feather name="lock" size={20} color={theme.text} />
              <ThemedText type="body" style={styles.settingsText}>
                Privacy & Security
              </ThemedText>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                { opacity: pressed ? 0.7 : 1 }
              ]}
            >
              <Feather name="help-circle" size={20} color={theme.text} />
              <ThemedText type="body" style={styles.settingsText}>
                Help & Support
              </ThemedText>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </Pressable>
          </Card>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { 
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.error,
                opacity: pressed ? 0.8 : 1,
              }
            ]}
          >
            <Feather name="log-out" size={20} color={theme.error} />
            <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
              Sign Out
            </ThemedText>
          </Pressable>

          <ThemedText type="small" style={[styles.version, { color: theme.textSecondary }]}>
            SafeHer v1.0.0
          </ThemedText>
        </View>
      )}
      keyExtractor={() => "profile"}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatarContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 36,
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  displayName: {
    marginBottom: Spacing.xs,
  },
  section: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  emptyContacts: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
  },
  emptyText: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  contactsList: {
    gap: Spacing.md,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  settingsText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  version: {
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
});

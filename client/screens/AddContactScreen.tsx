import React, { useState } from "react";
import { View, StyleSheet, TextInput, Alert, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Contacts from "expo-contacts";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { saveEmergencyContact } from "@/lib/storage";

const RELATIONSHIPS = ["Family", "Friend", "Partner", "Colleague", "Other"];

export default function AddContactScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [contactsPermission, setContactsPermission] = useState<boolean | null>(null);

  const handlePickContact = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Not Available", "Contact picking is not available on web. Please enter contact details manually.");
      return;
    }

    const { status } = await Contacts.requestPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to contacts to import contact details."
      );
      return;
    }

    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
    });

    if (data.length > 0) {
      const contact = data[0];
      if (contact.name) {
        setName(contact.name);
      }
      if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
        setPhone(contact.phoneNumbers[0].number || "");
      }
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a name");
      return;
    }

    if (!phone.trim()) {
      Alert.alert("Error", "Please enter a phone number");
      return;
    }

    if (!user) {
      Alert.alert("Error", "You must be logged in to add contacts");
      return;
    }

    setIsLoading(true);

    try {
      await saveEmergencyContact(user.id, {
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship || undefined,
      });

      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to save contact. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }]}>
        Add someone you trust to receive your emergency alerts
      </ThemedText>

      {Platform.OS !== "web" && (
        <Pressable
          onPress={handlePickContact}
          style={({ pressed }) => [
            styles.importButton,
            {
              backgroundColor: theme.primaryLight,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Feather name="users" size={20} color={theme.primary} />
          <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>
            Import from Contacts
          </ThemedText>
        </Pressable>
      )}

      <View style={styles.divider}>
        <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          or enter manually
        </ThemedText>
        <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <ThemedText type="body" style={styles.label}>
            Name
          </ThemedText>
          <View style={styles.inputContainer}>
            <Feather name="user" size={20} color={theme.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Contact name"
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText type="body" style={styles.label}>
            Phone Number
          </ThemedText>
          <View style={styles.inputContainer}>
            <Feather name="phone" size={20} color={theme.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Phone number"
              placeholderTextColor={theme.textSecondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText type="body" style={styles.label}>
            Relationship (Optional)
          </ThemedText>
          <View style={styles.relationshipContainer}>
            {RELATIONSHIPS.map((rel) => (
              <Pressable
                key={rel}
                onPress={() => setRelationship(relationship === rel ? "" : rel)}
                style={({ pressed }) => [
                  styles.relationshipChip,
                  {
                    backgroundColor: relationship === rel ? theme.primary : theme.backgroundDefault,
                    borderColor: relationship === rel ? theme.primary : theme.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <ThemedText
                  type="small"
                  style={{
                    color: relationship === rel ? "#FFFFFF" : theme.text,
                    fontWeight: relationship === rel ? "600" : "400",
                  }}
                >
                  {rel}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <Button
        onPress={handleSave}
        disabled={isLoading}
        style={[styles.saveButton, { backgroundColor: theme.primary }]}
      >
        {isLoading ? "Saving..." : "Add Emergency Contact"}
      </Button>

      <ThemedText type="small" style={[styles.disclaimer, { color: theme.textSecondary }]}>
        This contact will receive SMS alerts with your location when you trigger an SOS.
      </ThemedText>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing["2xl"],
  },
  importButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing["2xl"],
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  form: {
    gap: Spacing.xl,
    marginBottom: Spacing["2xl"],
  },
  inputGroup: {},
  label: {
    marginBottom: Spacing.sm,
    fontWeight: "500",
  },
  inputContainer: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: Spacing.lg,
    top: 14,
    zIndex: 1,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingLeft: Spacing["4xl"] + Spacing.sm,
    fontSize: Typography.body.fontSize,
    borderWidth: 1,
  },
  relationshipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  relationshipChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  saveButton: {
    marginBottom: Spacing.lg,
  },
  disclaimer: {
    textAlign: "center",
  },
});

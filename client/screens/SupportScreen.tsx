import React, { useState, useEffect } from "react";
import { FlatList, View, StyleSheet, Pressable, Linking, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface SupportLocation {
  id: string;
  name: string;
  type: "hospital" | "police" | "shelter" | "counseling";
  address: string;
  phone: string;
  distance?: string;
}

const SUPPORT_LOCATIONS: SupportLocation[] = [
  {
    id: "1",
    name: "City General Hospital",
    type: "hospital",
    address: "123 Medical Center Drive",
    phone: "+1-555-0100",
    distance: "0.5 mi",
  },
  {
    id: "2",
    name: "Central Police Station",
    type: "police",
    address: "456 Law Enforcement Blvd",
    phone: "+1-555-0911",
    distance: "0.8 mi",
  },
  {
    id: "3",
    name: "Women's Safe Haven",
    type: "shelter",
    address: "789 Sanctuary Lane",
    phone: "+1-555-0200",
    distance: "1.2 mi",
  },
  {
    id: "4",
    name: "Hope Counseling Center",
    type: "counseling",
    address: "321 Wellness Way",
    phone: "+1-555-0300",
    distance: "1.5 mi",
  },
  {
    id: "5",
    name: "Emergency Medical Services",
    type: "hospital",
    address: "555 First Response Road",
    phone: "+1-555-0101",
    distance: "2.0 mi",
  },
  {
    id: "6",
    name: "Community Support Center",
    type: "counseling",
    address: "888 Care Avenue",
    phone: "+1-555-0400",
    distance: "2.3 mi",
  },
];

const getTypeIcon = (type: string): keyof typeof Feather.glyphMap => {
  switch (type) {
    case "hospital":
      return "plus-circle";
    case "police":
      return "shield";
    case "shelter":
      return "home";
    case "counseling":
      return "heart";
    default:
      return "map-pin";
  }
};

const getTypeColor = (type: string): string => {
  switch (type) {
    case "hospital":
      return "#F44336";
    case "police":
      return "#2196F3";
    case "shelter":
      return "#9C27B0";
    case "counseling":
      return "#4CAF50";
    default:
      return "#757575";
  }
};

const getTypeLabel = (type: string): string => {
  switch (type) {
    case "hospital":
      return "Hospital";
    case "police":
      return "Police";
    case "shelter":
      return "Safe Space";
    case "counseling":
      return "Counseling";
    default:
      return type;
  }
};

type FilterType = "all" | "hospital" | "police" | "shelter" | "counseling";

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const [filter, setFilter] = useState<FilterType>("all");
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationPermission(status === "granted");
  };

  const requestLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status === "granted");
  };

  const handleCall = (phone: string) => {
    const phoneUrl = `tel:${phone.replace(/[^0-9+]/g, "")}`;
    Linking.canOpenURL(phoneUrl).then((supported) => {
      if (supported) {
        Linking.openURL(phoneUrl);
      } else {
        Alert.alert("Error", "Unable to make phone calls on this device");
      }
    });
  };

  const handleDirections = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    const url = Platform.select({
      ios: `maps:?q=${encodedAddress}`,
      android: `geo:0,0?q=${encodedAddress}`,
      default: `https://maps.google.com/?q=${encodedAddress}`,
    });

    Linking.canOpenURL(url as string).then((supported) => {
      if (supported) {
        Linking.openURL(url as string);
      }
    });
  };

  const filteredLocations = filter === "all" 
    ? SUPPORT_LOCATIONS 
    : SUPPORT_LOCATIONS.filter(loc => loc.type === filter);

  const renderFilter = (type: FilterType, label: string) => (
    <Pressable
      onPress={() => setFilter(type)}
      style={({ pressed }) => [
        styles.filterButton,
        {
          backgroundColor: filter === type ? theme.primary : theme.backgroundDefault,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <ThemedText
        type="small"
        style={{
          color: filter === type ? "#FFFFFF" : theme.text,
          fontWeight: filter === type ? "600" : "400",
        }}
      >
        {label}
      </ThemedText>
    </Pressable>
  );

  const renderLocation = ({ item }: { item: SupportLocation }) => {
    const typeColor = getTypeColor(item.type);
    
    return (
      <Card elevation={1} style={styles.locationCard}>
        <View style={styles.locationHeader}>
          <View style={[styles.typeIcon, { backgroundColor: `${typeColor}15` }]}>
            <Feather name={getTypeIcon(item.type)} size={20} color={typeColor} />
          </View>
          <View style={styles.locationInfo}>
            <ThemedText type="h4" numberOfLines={1}>
              {item.name}
            </ThemedText>
            <View style={styles.typeRow}>
              <View style={[styles.typeBadge, { backgroundColor: `${typeColor}15` }]}>
                <ThemedText type="small" style={{ color: typeColor, fontWeight: "500" }}>
                  {getTypeLabel(item.type)}
                </ThemedText>
              </View>
              {item.distance && (
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {item.distance} away
                </ThemedText>
              )}
            </View>
          </View>
        </View>
        
        <View style={styles.addressRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText 
            type="small" 
            numberOfLines={1}
            style={[styles.addressText, { color: theme.textSecondary }]}
          >
            {item.address}
          </ThemedText>
        </View>

        <View style={styles.actionButtons}>
          <Pressable
            onPress={() => handleCall(item.phone)}
            style={({ pressed }) => [
              styles.actionButton,
              { 
                backgroundColor: theme.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather name="phone" size={16} color="#FFFFFF" />
            <ThemedText type="small" style={styles.actionButtonText}>
              Call
            </ThemedText>
          </Pressable>
          
          <Pressable
            onPress={() => handleDirections(item.address)}
            style={({ pressed }) => [
              styles.actionButton,
              { 
                backgroundColor: theme.backgroundSecondary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather name="navigation" size={16} color={theme.text} />
            <ThemedText type="small" style={{ color: theme.text, fontWeight: "500" }}>
              Directions
            </ThemedText>
          </Pressable>
        </View>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {!locationPermission && (
        <View style={[styles.permissionBanner, { backgroundColor: theme.primaryLight }]}>
          <Feather name="map-pin" size={18} color={theme.primary} />
          <ThemedText type="small" style={[styles.permissionText, { color: theme.primary }]}>
            Enable location to find nearby support
          </ThemedText>
          <Pressable
            onPress={requestLocationPermission}
            style={({ pressed }) => [
              styles.enableButton,
              { 
                backgroundColor: theme.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <ThemedText type="small" style={{ color: "#FFFFFF", fontWeight: "600" }}>
              Enable
            </ThemedText>
          </Pressable>
        </View>
      )}
      
      <FlatList
        style={styles.list}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={filteredLocations}
        renderItem={renderLocation}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
              Find help and support near you
            </ThemedText>
            <View style={styles.filters}>
              {renderFilter("all", "All")}
              {renderFilter("hospital", "Hospitals")}
              {renderFilter("police", "Police")}
              {renderFilter("shelter", "Safe Spaces")}
              {renderFilter("counseling", "Counseling")}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="map-pin" size={48} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
              No locations found for this filter
            </ThemedText>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    zIndex: 10,
    gap: Spacing.sm,
  },
  permissionText: {
    flex: 1,
  },
  enableButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  list: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  filterButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  locationCard: {
    padding: Spacing.lg,
  },
  locationHeader: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  locationInfo: {
    flex: 1,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  addressText: {
    flex: 1,
  },
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  separator: {
    height: Spacing.md,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
});

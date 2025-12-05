import React from "react";
import { FlatList, View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface TipCategory {
  id: string;
  title: string;
  description: string;
  iconName: keyof typeof Feather.glyphMap;
  tipCount: number;
  color: string;
}

const CATEGORIES: TipCategory[] = [
  {
    id: "travel",
    title: "Travel Safety",
    description: "Stay safe while traveling alone or with others",
    iconName: "map",
    tipCount: 12,
    color: "#4CAF50",
  },
  {
    id: "digital",
    title: "Digital Security",
    description: "Protect your online presence and privacy",
    iconName: "shield",
    tipCount: 15,
    color: "#2196F3",
  },
  {
    id: "defense",
    title: "Self-Defense",
    description: "Basic techniques and awareness tips",
    iconName: "zap",
    tipCount: 8,
    color: "#FF9800",
  },
  {
    id: "emergency",
    title: "Emergency Prep",
    description: "Be prepared for unexpected situations",
    iconName: "alert-triangle",
    tipCount: 10,
    color: "#F44336",
  },
  {
    id: "home",
    title: "Home Safety",
    description: "Secure your living space",
    iconName: "home",
    tipCount: 9,
    color: "#9C27B0",
  },
  {
    id: "work",
    title: "Workplace Safety",
    description: "Navigate professional environments safely",
    iconName: "briefcase",
    tipCount: 7,
    color: "#00BCD4",
  },
];

export default function TipsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const renderCategory = ({ item }: { item: TipCategory }) => (
    <Pressable
      onPress={() => navigation.navigate("TipDetail", { tipId: item.id })}
      style={({ pressed }) => [
        styles.categoryContainer,
        { opacity: pressed ? 0.8 : 1 }
      ]}
    >
      <Card elevation={1} style={styles.categoryCard}>
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
          <Feather name={item.iconName} size={28} color={item.color} />
        </View>
        <View style={styles.categoryInfo}>
          <ThemedText type="h4" style={styles.categoryTitle}>
            {item.title}
          </ThemedText>
          <ThemedText 
            type="small" 
            numberOfLines={2} 
            style={[styles.categoryDescription, { color: theme.textSecondary }]}
          >
            {item.description}
          </ThemedText>
          <View style={styles.tipCountContainer}>
            <Feather name="file-text" size={12} color={theme.textSecondary} />
            <ThemedText 
              type="small" 
              style={[styles.tipCount, { color: theme.textSecondary }]}
            >
              {item.tipCount} tips
            </ThemedText>
          </View>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Card>
    </Pressable>
  );

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={CATEGORIES}
      renderItem={renderCategory}
      keyExtractor={(item) => item.id}
      numColumns={1}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Browse safety guides and best practices
          </ThemedText>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  categoryContainer: {
    borderRadius: BorderRadius.sm,
  },
  categoryCard: {
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  categoryInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  categoryTitle: {
    marginBottom: Spacing.xs,
  },
  categoryDescription: {
    marginBottom: Spacing.sm,
  },
  tipCountContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  tipCount: {
    opacity: 0.7,
  },
  separator: {
    height: Spacing.md,
  },
});

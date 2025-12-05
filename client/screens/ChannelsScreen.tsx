import React, { useState } from "react";
import { FlatList, View, StyleSheet, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface Channel {
  id: string;
  name: string;
  topic: string;
  description: string;
  memberCount: number;
  lastMessage?: string;
  unreadCount: number;
}

const CHANNELS: Channel[] = [
  {
    id: "1",
    name: "Safety First",
    topic: "general",
    description: "General safety discussions and tips",
    memberCount: 1247,
    lastMessage: "Remember to always share your location...",
    unreadCount: 3,
  },
  {
    id: "2",
    name: "Night Owls",
    topic: "travel",
    description: "Late night safety tips and support",
    memberCount: 892,
    lastMessage: "Does anyone know a safe route from...",
    unreadCount: 0,
  },
  {
    id: "3",
    name: "Tech Safety",
    topic: "digital",
    description: "Digital security and online safety",
    memberCount: 654,
    lastMessage: "New privacy settings update available...",
    unreadCount: 5,
  },
  {
    id: "4",
    name: "Self Defense",
    topic: "defense",
    description: "Self-defense techniques and classes",
    memberCount: 1089,
    lastMessage: "Join our virtual class this Saturday...",
    unreadCount: 0,
  },
  {
    id: "5",
    name: "Safe Travels",
    topic: "travel",
    description: "Travel safety tips and experiences",
    memberCount: 743,
    lastMessage: "Best apps for solo travel safety...",
    unreadCount: 2,
  },
  {
    id: "6",
    name: "Support Circle",
    topic: "support",
    description: "Emotional support and encouragement",
    memberCount: 1534,
    lastMessage: "You are not alone. We are here for you.",
    unreadCount: 0,
  },
];

const getTopicIcon = (topic: string): keyof typeof Feather.glyphMap => {
  switch (topic) {
    case "general":
      return "message-circle";
    case "travel":
      return "map";
    case "digital":
      return "shield";
    case "defense":
      return "zap";
    case "support":
      return "heart";
    default:
      return "hash";
  }
};

export default function ChannelsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderChannel = ({ item }: { item: Channel }) => (
    <Pressable
      onPress={() => navigation.navigate("ChannelDetail", { 
        channelId: item.id, 
        channelName: item.name 
      })}
      style={({ pressed }) => [
        styles.channelContainer,
        { opacity: pressed ? 0.8 : 1 }
      ]}
    >
      <Card elevation={1} style={styles.channelCard}>
        <View style={styles.channelContent}>
          <View style={[styles.iconContainer, { backgroundColor: theme.primaryLight }]}>
            <Feather 
              name={getTopicIcon(item.topic)} 
              size={20} 
              color={theme.primary} 
            />
          </View>
          <View style={styles.channelInfo}>
            <View style={styles.channelHeader}>
              <ThemedText type="h4" numberOfLines={1} style={styles.channelName}>
                {item.name}
              </ThemedText>
              {item.unreadCount > 0 && (
                <View style={[styles.badge, { backgroundColor: theme.primary }]}>
                  <ThemedText type="small" style={styles.badgeText}>
                    {item.unreadCount}
                  </ThemedText>
                </View>
              )}
            </View>
            <ThemedText 
              type="small" 
              numberOfLines={1} 
              style={[styles.lastMessage, { color: theme.textSecondary }]}
            >
              {item.lastMessage}
            </ThemedText>
            <ThemedText 
              type="small" 
              style={[styles.memberCount, { color: theme.textSecondary }]}
            >
              {item.memberCount.toLocaleString()} members
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </View>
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
      data={CHANNELS}
      renderItem={renderChannel}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.primary}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Connect with supportive communities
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
  channelContainer: {
    borderRadius: BorderRadius.sm,
  },
  channelCard: {
    padding: Spacing.lg,
  },
  channelContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  channelInfo: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  channelHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  channelName: {
    flex: 1,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  lastMessage: {
    marginBottom: Spacing.xs,
  },
  memberCount: {
    opacity: 0.7,
  },
  separator: {
    height: Spacing.md,
  },
});

import React, { useState, useRef, useEffect } from "react";
import { 
  View, 
  StyleSheet, 
  TextInput, 
  Pressable, 
  FlatList, 
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "1",
    userId: "system",
    userName: "SafeHer Bot",
    content: "Welcome to the Safety First channel! This is a safe space for women to share safety tips and support each other.",
    timestamp: new Date(Date.now() - 3600000 * 24),
    isOwn: false,
  },
  {
    id: "2",
    userId: "user1",
    userName: "Sarah M.",
    content: "Hi everyone! Just wanted to share that I found a great self-defense class in my area. Highly recommend!",
    timestamp: new Date(Date.now() - 3600000 * 2),
    isOwn: false,
  },
  {
    id: "3",
    userId: "user2",
    userName: "Emily R.",
    content: "That's awesome Sarah! I've been looking for one. Can you share more details?",
    timestamp: new Date(Date.now() - 3600000),
    isOwn: false,
  },
  {
    id: "4",
    userId: "user1",
    userName: "Sarah M.",
    content: "Of course! It's at the community center, every Saturday morning. They offer beginner classes too.",
    timestamp: new Date(Date.now() - 1800000),
    isOwn: false,
  },
];

export default function ChannelDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { user } = useAuth();
  const route = useRoute<RouteProp<RootStackParamList, "ChannelDetail">>();
  
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (!inputText.trim() || !user) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.displayName,
      content: inputText.trim(),
      timestamp: new Date(),
      isOwn: true,
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}d ago`;
    } else if (hours > 0) {
      return `${hours}h ago`;
    } else {
      const minutes = Math.floor(diff / 60000);
      return minutes > 0 ? `${minutes}m ago` : "Just now";
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.isOwn ? styles.ownMessage : styles.otherMessage,
      ]}
    >
      {!item.isOwn && (
        <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="small" style={{ color: theme.primary, fontWeight: "600" }}>
            {item.userName.charAt(0).toUpperCase()}
          </ThemedText>
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          item.isOwn
            ? { backgroundColor: theme.primary }
            : { backgroundColor: theme.backgroundDefault },
        ]}
      >
        {!item.isOwn && (
          <ThemedText type="small" style={[styles.userName, { color: theme.primary }]}>
            {item.userName}
          </ThemedText>
        )}
        <ThemedText
          type="body"
          style={[
            styles.messageText,
            { color: item.isOwn ? "#FFFFFF" : theme.text },
          ]}
        >
          {item.content}
        </ThemedText>
        <ThemedText
          type="small"
          style={[
            styles.timestamp,
            { color: item.isOwn ? "rgba(255,255,255,0.7)" : theme.textSecondary },
          ]}
        >
          {formatTime(item.timestamp)}
        </ThemedText>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <FlatList
        ref={flatListRef}
        style={styles.messagesList}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: Spacing.lg,
          paddingHorizontal: Spacing.lg,
        }}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.backgroundDefault,
            paddingBottom: insets.bottom + Spacing.sm,
            borderTopColor: theme.border,
          },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
            },
          ]}
          placeholder="Type a message..."
          placeholderTextColor={theme.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <Pressable
          onPress={handleSend}
          disabled={!inputText.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            {
              backgroundColor: inputText.trim() ? theme.primary : theme.backgroundTertiary,
              opacity: pressed && inputText.trim() ? 0.8 : 1,
            },
          ]}
        >
          <Feather
            name="send"
            size={20}
            color={inputText.trim() ? "#FFFFFF" : theme.textSecondary}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messageContainer: {
    flexDirection: "row",
    maxWidth: "85%",
  },
  ownMessage: {
    alignSelf: "flex-end",
  },
  otherMessage: {
    alignSelf: "flex-start",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.sm,
  },
  messageBubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    maxWidth: "100%",
  },
  userName: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  messageText: {},
  timestamp: {
    marginTop: Spacing.xs,
    alignSelf: "flex-end",
  },
  separator: {
    height: Spacing.md,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: Typography.body.fontSize,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});

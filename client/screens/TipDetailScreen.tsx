import React from "react";
import { ScrollView, View, StyleSheet, Pressable, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface TipContent {
  id: string;
  category: string;
  title: string;
  summary: string;
  tips: Array<{
    title: string;
    description: string;
    iconName: keyof typeof Feather.glyphMap;
  }>;
}

const TIPS_DATA: Record<string, TipContent> = {
  travel: {
    id: "travel",
    category: "Travel Safety",
    title: "Stay Safe While Traveling",
    summary: "Essential tips for traveling safely, whether alone or with others.",
    tips: [
      {
        title: "Share Your Itinerary",
        description: "Always let someone know where you're going and when you expect to arrive. Share your travel plans with a trusted friend or family member.",
        iconName: "share-2",
      },
      {
        title: "Stay Connected",
        description: "Keep your phone charged and have backup power. Enable location sharing with trusted contacts so they can track your journey.",
        iconName: "smartphone",
      },
      {
        title: "Research Your Destination",
        description: "Before traveling, research the safety of your destination. Know which areas to avoid and where to find help if needed.",
        iconName: "map",
      },
      {
        title: "Trust Your Instincts",
        description: "If something feels wrong, trust your gut. It's better to be cautious than to put yourself in a potentially dangerous situation.",
        iconName: "alert-circle",
      },
      {
        title: "Keep Valuables Secure",
        description: "Use money belts or hidden pockets for important documents. Don't display expensive jewelry or electronics in public.",
        iconName: "lock",
      },
    ],
  },
  digital: {
    id: "digital",
    category: "Digital Security",
    title: "Protect Your Online Presence",
    summary: "Learn how to stay safe online and protect your personal information.",
    tips: [
      {
        title: "Use Strong Passwords",
        description: "Create unique, complex passwords for each account. Use a password manager to keep track of them securely.",
        iconName: "key",
      },
      {
        title: "Enable Two-Factor Authentication",
        description: "Add an extra layer of security to your accounts by enabling 2FA wherever possible.",
        iconName: "shield",
      },
      {
        title: "Be Careful What You Share",
        description: "Think twice before posting personal information online. Avoid sharing your location, daily routine, or vacation plans publicly.",
        iconName: "eye-off",
      },
      {
        title: "Review Privacy Settings",
        description: "Regularly check and update privacy settings on social media accounts. Limit who can see your posts and personal information.",
        iconName: "settings",
      },
      {
        title: "Recognize Phishing Attempts",
        description: "Be wary of suspicious emails, messages, or links. Verify the sender before clicking on any links or providing personal information.",
        iconName: "alert-triangle",
      },
    ],
  },
  defense: {
    id: "defense",
    category: "Self-Defense",
    title: "Basic Self-Defense Tips",
    summary: "Learn basic self-defense techniques and awareness strategies.",
    tips: [
      {
        title: "Stay Aware of Surroundings",
        description: "Keep your head up and phone away when walking. Be aware of who's around you and trust your instincts if something feels off.",
        iconName: "eye",
      },
      {
        title: "Walk with Confidence",
        description: "Project confidence through your body language. Walk with purpose and make brief eye contact with people you pass.",
        iconName: "user",
      },
      {
        title: "Know Your Escape Routes",
        description: "When entering a new space, note the exits. Position yourself near doors when possible and always have a plan to leave quickly.",
        iconName: "log-out",
      },
      {
        title: "Use Your Voice",
        description: "If threatened, use a loud, assertive voice to draw attention. Yell 'Fire!' or 'Help!' to attract others' attention.",
        iconName: "volume-2",
      },
      {
        title: "Target Vulnerable Areas",
        description: "If physical defense is necessary, target eyes, nose, throat, groin, and knees. These areas are most vulnerable regardless of attacker's size.",
        iconName: "target",
      },
    ],
  },
  emergency: {
    id: "emergency",
    category: "Emergency Prep",
    title: "Be Prepared for Emergencies",
    summary: "Essential preparation tips for unexpected situations.",
    tips: [
      {
        title: "Create an Emergency Kit",
        description: "Keep a small emergency kit with essentials: phone charger, cash, important documents, medication, and basic first aid supplies.",
        iconName: "package",
      },
      {
        title: "Know Emergency Numbers",
        description: "Memorize important numbers including local emergency services, poison control, and contacts who can help in crisis.",
        iconName: "phone",
      },
      {
        title: "Establish a Check-In System",
        description: "Set up regular check-ins with trusted contacts. Agree on a code word that signals you need help without alerting others.",
        iconName: "clock",
      },
      {
        title: "Keep Your Phone Charged",
        description: "Always keep your phone charged above 50%. Carry a portable charger for emergencies.",
        iconName: "battery-charging",
      },
      {
        title: "Know First Aid Basics",
        description: "Learn basic first aid and CPR. These skills could save your life or someone else's in an emergency.",
        iconName: "heart",
      },
    ],
  },
  home: {
    id: "home",
    category: "Home Safety",
    title: "Secure Your Living Space",
    summary: "Tips for making your home a safe haven.",
    tips: [
      {
        title: "Secure Entry Points",
        description: "Install quality locks on doors and windows. Consider adding a peephole, chain lock, and smart doorbell for added security.",
        iconName: "lock",
      },
      {
        title: "Create Lighting Strategy",
        description: "Use motion-sensor lights outside and timer lights inside when away. Well-lit areas deter intruders.",
        iconName: "sun",
      },
      {
        title: "Know Your Neighbors",
        description: "Build relationships with neighbors who can watch your home and alert you to suspicious activity.",
        iconName: "users",
      },
      {
        title: "Don't Advertise Absence",
        description: "Avoid posting about vacations in real-time. Have someone collect mail and packages while you're away.",
        iconName: "eye-off",
      },
      {
        title: "Have an Emergency Plan",
        description: "Create escape routes and designate a safe meeting spot. Practice your plan so it becomes automatic in emergencies.",
        iconName: "navigation",
      },
    ],
  },
  work: {
    id: "work",
    category: "Workplace Safety",
    title: "Navigate Professional Environments",
    summary: "Stay safe in workplace and professional settings.",
    tips: [
      {
        title: "Document Everything",
        description: "Keep records of any uncomfortable interactions. Save emails, messages, and note dates and witnesses of incidents.",
        iconName: "file-text",
      },
      {
        title: "Know Company Policies",
        description: "Familiarize yourself with harassment policies and reporting procedures. Know who to contact if issues arise.",
        iconName: "book",
      },
      {
        title: "Trust Your Instincts",
        description: "If a situation feels uncomfortable, remove yourself. You don't need to justify your discomfort to anyone.",
        iconName: "alert-circle",
      },
      {
        title: "Build Support Networks",
        description: "Connect with colleagues you trust. Having allies can help you navigate difficult situations and provide witnesses if needed.",
        iconName: "users",
      },
      {
        title: "Plan Safe Commutes",
        description: "Know your routes, park in well-lit areas, and be cautious in parking garages. Walk with colleagues when possible.",
        iconName: "navigation",
      },
    ],
  },
};

export default function TipDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<RouteProp<RootStackParamList, "TipDetail">>();
  
  const tipContent = TIPS_DATA[route.params.tipId] || TIPS_DATA.travel;

  const handleShare = async () => {
    try {
      await Share.share({
        title: tipContent.title,
        message: `${tipContent.title}\n\n${tipContent.summary}\n\nShared from SafeHer app`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="small" style={{ color: theme.primary, fontWeight: "600" }}>
            {tipContent.category}
          </ThemedText>
        </View>
        <ThemedText type="h1" style={styles.title}>
          {tipContent.title}
        </ThemedText>
        <ThemedText type="body" style={[styles.summary, { color: theme.textSecondary }]}>
          {tipContent.summary}
        </ThemedText>
      </View>

      <View style={styles.tipsContainer}>
        {tipContent.tips.map((tip, index) => (
          <Card key={index} elevation={1} style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <View style={[styles.tipIcon, { backgroundColor: theme.primaryLight }]}>
                <Feather name={tip.iconName} size={20} color={theme.primary} />
              </View>
              <ThemedText type="h4" style={styles.tipTitle}>
                {tip.title}
              </ThemedText>
            </View>
            <ThemedText type="body" style={[styles.tipDescription, { color: theme.textSecondary }]}>
              {tip.description}
            </ThemedText>
          </Card>
        ))}
      </View>

      <Pressable
        onPress={handleShare}
        style={({ pressed }) => [
          styles.shareButton,
          {
            backgroundColor: theme.primary,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Feather name="share" size={20} color="#FFFFFF" />
        <ThemedText type="body" style={styles.shareButtonText}>
          Share These Tips
        </ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing["2xl"],
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  title: {
    marginBottom: Spacing.md,
  },
  summary: {},
  tipsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  tipCard: {
    padding: Spacing.lg,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  tipTitle: {
    flex: 1,
  },
  tipDescription: {},
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.lg,
  },
  shareButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

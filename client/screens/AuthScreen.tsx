import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert, Image, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { login, register } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!isLogin && !displayName.trim()) {
      Alert.alert("Error", "Please enter your name");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      let success: boolean;
      
      if (isLogin) {
        success = await login(email, password);
        if (!success) {
          Alert.alert("Error", "Invalid email or password");
        }
      } else {
        success = await register(email, password, displayName);
        if (!success) {
          Alert.alert("Error", "An account with this email already exists");
        }
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing["4xl"],
            paddingBottom: insets.bottom + Spacing["2xl"],
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <ThemedText type="h1" style={styles.title}>
            SafeHer
          </ThemedText>
          <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }]}>
            Your safety companion
          </ThemedText>
        </View>

        <View style={styles.form}>
          <ThemedText type="h2" style={styles.formTitle}>
            {isLogin ? "Welcome Back" : "Create Account"}
          </ThemedText>

          {!isLogin && (
            <View style={styles.inputContainer}>
              <Feather 
                name="user" 
                size={20} 
                color={theme.textSecondary} 
                style={styles.inputIcon}
              />
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundDefault,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Your name"
                placeholderTextColor={theme.textSecondary}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Feather 
              name="mail" 
              size={20} 
              color={theme.textSecondary} 
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Email address"
              placeholderTextColor={theme.textSecondary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputContainer}>
            <Feather 
              name="lock" 
              size={20} 
              color={theme.textSecondary} 
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                styles.passwordInput,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Password"
              placeholderTextColor={theme.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
              hitSlop={8}
            >
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          <Button
            onPress={handleSubmit}
            disabled={isLoading}
            style={[styles.submitButton, { backgroundColor: theme.primary }]}
          >
            {isLoading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
          </Button>

          <Pressable
            onPress={() => {
              setIsLogin(!isLogin);
              setEmail("");
              setPassword("");
              setDisplayName("");
            }}
            style={({ pressed }) => [
              styles.switchButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>
                {isLogin ? "Sign Up" : "Sign In"}
              </ThemedText>
            </ThemedText>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <ThemedText type="small" style={[styles.footerText, { color: theme.textSecondary }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </ThemedText>
        </View>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    textAlign: "center",
  },
  form: {
    flex: 1,
  },
  formTitle: {
    marginBottom: Spacing["2xl"],
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: Spacing.lg,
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
  passwordInput: {
    paddingRight: Spacing["4xl"] + Spacing.sm,
  },
  eyeButton: {
    position: "absolute",
    right: Spacing.lg,
    top: 14,
    zIndex: 1,
  },
  submitButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing["2xl"],
  },
  switchButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  footer: {
    marginTop: "auto",
    paddingTop: Spacing["2xl"],
  },
  footerText: {
    textAlign: "center",
  },
});

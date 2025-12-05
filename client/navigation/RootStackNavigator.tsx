import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import AuthScreen from "@/screens/AuthScreen";
import SOSAlertModal from "@/screens/SOSAlertModal";
import ChannelDetailScreen from "@/screens/ChannelDetailScreen";
import TipDetailScreen from "@/screens/TipDetailScreen";
import AddContactScreen from "@/screens/AddContactScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useAuth } from "@/hooks/useAuth";

export type RootStackParamList = {
  Main: undefined;
  Auth: undefined;
  SOSAlert: undefined;
  ChannelDetail: { channelId: string; channelName: string };
  TipDetail: { tipId: string };
  AddContact: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {isAuthenticated ? (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SOSAlert"
            component={SOSAlertModal}
            options={{
              presentation: "fullScreenModal",
              headerShown: false,
              animation: "fade",
            }}
          />
          <Stack.Screen
            name="ChannelDetail"
            component={ChannelDetailScreen}
            options={({ route }) => ({
              headerTitle: route.params.channelName,
            })}
          />
          <Stack.Screen
            name="TipDetail"
            component={TipDetailScreen}
            options={{
              headerTitle: "Safety Tip",
            }}
          />
          <Stack.Screen
            name="AddContact"
            component={AddContactScreen}
            options={{
              presentation: "modal",
              headerTitle: "Add Contact",
            }}
          />
        </>
      ) : (
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}

import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ChannelsScreen from "@/screens/ChannelsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ChannelsStackParamList = {
  Channels: undefined;
};

const Stack = createNativeStackNavigator<ChannelsStackParamList>();

export default function ChannelsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Channels"
        component={ChannelsScreen}
        options={{
          headerTitle: "Channels",
        }}
      />
    </Stack.Navigator>
  );
}

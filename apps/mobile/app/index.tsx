import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import HomeScreen from "./HomeScreen";

const Stack = createNativeStackNavigator();

export default function Index() {
  return <HomeScreen />;
}

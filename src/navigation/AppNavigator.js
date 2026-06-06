import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";

import HomeScreen from "../screens/HomeScreen";
import StudentsScreen from "../screens/StudentsScreen";
import PeriodsScreen from "../screens/PeriodsScreen";
import MakePaymentsScreen from "../screens/MakePaymentsScreen";
import PaymentsScreen from "../screens/PaymentsScreen";
import StudentDetailsScreen from "../screens/StudentDetailsScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

/* HOME FLOW */
function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ title: "Periods" }}
      />

      <Stack.Screen
        name="MakePayments"
        component={MakePaymentsScreen}
        options={{ title: "Make Payments" }}
      />

      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
        options={{ title: "Student Details" }}
      />
    </Stack.Navigator>
  );
}

/* STUDENTS FLOW */
function StudentsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="StudentsMain"
        component={StudentsScreen}
        options={{ title: "Students" }}
      />

      <Stack.Screen
        name="Payments"
        component={PaymentsScreen}
        options={{ title: "Payment History" }}
      />

      <Stack.Screen
        name="StudentDetails"
        component={StudentDetailsScreen}
        options={{ title: "Student Details" }}
      />
    </Stack.Navigator>
  );
}

/* MAIN APP */
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: "#121212",
          },
          headerTintColor: "#fff",
          tabBarStyle: {
            backgroundColor: "#1e1e1e",
            borderTopWidth: 0,
          },
          tabBarActiveTintColor: "#00bfff",
          tabBarInactiveTintColor: "gray",
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{ headerShown: false }}
        />

        <Tab.Screen
          name="Students"
          component={StudentsStack}
          options={{ headerShown: false }}
        />

        <Tab.Screen
          name="Periods"
          component={PeriodsScreen}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
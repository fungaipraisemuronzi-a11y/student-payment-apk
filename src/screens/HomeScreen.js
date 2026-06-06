import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PERIOD_KEY = "periods_list";

export default function HomeScreen({ navigation }) {
  const [periods, setPeriods] = useState([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", load);
    return unsubscribe;
  }, [navigation]);

  const load = async () => {
    const data = await AsyncStorage.getItem(PERIOD_KEY);
    if (data) {
      setPeriods(JSON.parse(data));
    }
  };

  const deletePeriod = (periodId, periodName) => {
    Alert.alert(
      "Delete Period",
      `Are you sure you want to delete "${periodName}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const updated = periods.filter(
              (p) => p.id !== periodId
            );

            setPeriods(updated);

            await AsyncStorage.setItem(
              PERIOD_KEY,
              JSON.stringify(updated)
            );
          },
        },
      ]
    );
  };

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
        backgroundColor: "#121212",
      }}
    >
      <Text
        style={{
          color: "white",
          fontSize: 22,
          marginBottom: 10,
        }}
      >
        📅 Select Period
      </Text>

      <FlatList
        data={periods}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              marginTop: 10,
              padding: 15,
              backgroundColor: "#1e1e1e",
              borderRadius: 8,
            }}
          >
            {/* Open Period */}
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("MakePayments", {
                  periodId: item.id,
                })
              }
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                }}
              >
                {item.name}
              </Text>

              <Text
                style={{
                  color: "#4caf50",
                  marginTop: 4,
                }}
              >
                Target: ${item.target}
              </Text>

              <Text
                style={{
                  color: "#999",
                  marginTop: 4,
                }}
              >
                {item.startDate} → {item.endDate}
              </Text>
            </TouchableOpacity>

            {/* Delete Button */}
            <TouchableOpacity
              onPress={() =>
                deletePeriod(item.id, item.name)
              }
              style={{
                marginTop: 10,
                backgroundColor: "#d32f2f",
                padding: 10,
                borderRadius: 6,
              }}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                Delete Period
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
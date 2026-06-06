import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PERIOD_KEY = "periods_list";

export default function PeriodsScreen() {
  const [periods, setPeriods] = useState([]);

  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [dailyFare, setDailyFare] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await AsyncStorage.getItem(PERIOD_KEY);

    if (data) {
      setPeriods(JSON.parse(data));
    }
  };

  const save = async (data) => {
    await AsyncStorage.setItem(
      PERIOD_KEY,
      JSON.stringify(data)
    );
  };

  const addPeriod = async () => {
    if (!name.trim() || !target) return;

    const newPeriod = {
      id: Date.now().toString(),
      name: name.trim(),
      target: Number(target),
      dailyFare: Number(dailyFare || 0),
      startDate: startDate || null,
      endDate: endDate || null,
    };

    const updated = [...periods, newPeriod];

    setPeriods(updated);
    await save(updated);

    setName("");
    setTarget("");
    setDailyFare("");
    setStartDate("");
    setEndDate("");
  };

  const deletePeriod = async (id) => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this period?"
      );

      if (!confirmed) return;
    } else {
      Alert.alert(
        "Delete Period",
        "Are you sure you want to delete this period?",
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
                (p) => p.id !== id
              );

              setPeriods(updated);
              await save(updated);
            },
          },
        ]
      );

      return;
    }

    const updated = periods.filter(
      (p) => p.id !== id
    );

    setPeriods(updated);
    await save(updated);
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
        📅 Periods
      </Text>

      <TextInput
        placeholder="Period Name"
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
        style={inputStyle}
      />

      <TextInput
        placeholder="Target Amount"
        placeholderTextColor="#888"
        keyboardType="numeric"
        value={target}
        onChangeText={setTarget}
        style={inputStyle}
      />

      <TextInput
        placeholder="Daily Fare"
        placeholderTextColor="#888"
        keyboardType="numeric"
        value={dailyFare}
        onChangeText={setDailyFare}
        style={inputStyle}
      />

      <TextInput
        placeholder="Start Date (optional)"
        placeholderTextColor="#888"
        value={startDate}
        onChangeText={setStartDate}
        style={inputStyle}
      />

      <TextInput
        placeholder="End Date (optional)"
        placeholderTextColor="#888"
        value={endDate}
        onChangeText={setEndDate}
        style={inputStyle}
      />

      <TouchableOpacity
        onPress={addPeriod}
        style={{
          backgroundColor: "#2196f3",
          padding: 12,
          borderRadius: 8,
          marginTop: 5,
        }}
      >
        <Text
          style={{
            color: "white",
            textAlign: "center",
          }}
        >
          Create Period
        </Text>
      </TouchableOpacity>

      <FlatList
        data={periods}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              marginTop: 10,
              padding: 12,
              backgroundColor: "#1e1e1e",
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 16,
              }}
            >
              📌 {item.name}
            </Text>

            <Text
              style={{
                color: "#4caf50",
                marginTop: 4,
              }}
            >
              🎯 Target: ${item.target}
            </Text>

            <Text
              style={{
                color: "#ff9800",
                marginTop: 4,
              }}
            >
              💵 Daily Fare: ${item.dailyFare || 0}
            </Text>

            <Text
              style={{
                color: "#aaa",
                marginTop: 4,
              }}
            >
              📅 {item.startDate || "No start"} →{" "}
              {item.endDate || "No end"}
            </Text>

            <TouchableOpacity
              onPress={() => deletePeriod(item.id)}
              style={{
                marginTop: 10,
                backgroundColor: "#f44336",
                padding: 8,
                borderRadius: 6,
              }}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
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

const inputStyle = {
  backgroundColor: "#1e1e1e",
  color: "white",
  padding: 10,
  marginVertical: 8,
  borderRadius: 8,
};
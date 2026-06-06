import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Platform,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "students_list";

export default function StudentsScreen({ navigation }) {
  const [name, setName] = useState("");
  const [students, setStudents] = useState([]);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      setStudents(JSON.parse(data));
    }
  };

  const save = async (data) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const addStudent = () => {
    if (!name.trim()) return;

    const newStudent = {
      id: Date.now().toString(),
      name: name.trim(),
      payments: [],
    };

    const updated = [...students, newStudent];

    setStudents(updated);
    save(updated);
    setName("");
  };

  const deleteStudent = (id, name) => {
    const performDelete = async () => {
      const updated = students.filter((s) => s.id !== id);

      setStudents(updated);
      await save(updated);
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${name}"?`
      );

      if (confirmed) {
        performDelete();
      }
    } else {
      Alert.alert(
        "Delete Student",
        `Are you sure you want to delete "${name}"?`,
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Delete",
            style: "destructive",
            onPress: performDelete,
          },
        ]
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#121212", padding: 20 }}>
      <Text
        style={{
          color: "white",
          fontSize: 28,
          marginBottom: 10,
        }}
      >
        Students
      </Text>

      <TextInput
        placeholder="Student Name"
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
        style={{
          backgroundColor: "#1e1e1e",
          color: "white",
          padding: 12,
          marginBottom: 10,
          borderRadius: 8,
        }}
      />

      <TouchableOpacity
        onPress={addStudent}
        style={{
          backgroundColor: "#007bff",
          padding: 12,
          borderRadius: 8,
          marginBottom: 15,
        }}
      >
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          Add Student
        </Text>
      </TouchableOpacity>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#1e1e1e",
              padding: 12,
              marginBottom: 10,
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 16,
                marginBottom: 10,
              }}
            >
              👤 {item.name}
            </Text>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Payments", {
                    studentId: item.id,
                  })
                }
              >
                <Text style={{ color: "#00ff88" }}>
                  View Payments
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  deleteStudent(item.id, item.name)
                }
              >
                <Text style={{ color: "red" }}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}
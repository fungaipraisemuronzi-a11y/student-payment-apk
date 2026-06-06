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

const STUDENTS_KEY = "students_list";
const PERIOD_KEY = "periods_list";

export default function MakePaymentsScreen({
  route,
  navigation,
}) {
  const { periodId } = route.params;

  const [students, setStudents] = useState([]);
  const [period, setPeriod] = useState(null);
  const [amounts, setAmounts] = useState({});

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const studentsData = await AsyncStorage.getItem(STUDENTS_KEY);
    const periodsData = await AsyncStorage.getItem(PERIOD_KEY);

    if (studentsData) setStudents(JSON.parse(studentsData));

    if (periodsData) {
      const allPeriods = JSON.parse(periodsData);
      const selected = allPeriods.find((p) => p.id === periodId);
      setPeriod(selected);
    }
  };

  // ✅ ADD PAYMENT (FIXED - NO RELOAD BUG)
  const addPayment = async (studentId) => {
    const amount = amounts[studentId];

    if (!amount || isNaN(amount)) return;

    const updatedStudents = students.map((student) => {
      if (student.id === studentId) {
        return {
          ...student,
          payments: [
            ...(student.payments || []),
            {
              id: Date.now().toString(),
              amount: Number(amount),
              date: new Date().toLocaleDateString(),
              periodId,
            },
          ],
        };
      }
      return student;
    });

    await AsyncStorage.setItem(
      STUDENTS_KEY,
      JSON.stringify(updatedStudents)
    );

    setStudents(updatedStudents);

    setAmounts({
      ...amounts,
      [studentId]: "",
    });
  };

  // ✅ MARK ABSENT (FIXED - NO RELOAD BUG)
  const markAbsent = (studentId) => {
    const confirmAction = async () => {
      const updatedStudents = students.map((student) => {
        if (student.id === studentId) {
          return {
            ...student,
            absences: [
              ...(student.absences || []),
              {
                id: Date.now().toString(),
                date: new Date().toLocaleDateString(),
                periodId,
              },
            ],
          };
        }
        return student;
      });

      await AsyncStorage.setItem(
        STUDENTS_KEY,
        JSON.stringify(updatedStudents)
      );

      setStudents(updatedStudents);
    };

    if (Platform.OS === "web") {
      if (window.confirm("Mark this student absent?")) {
        confirmAction();
      }
    } else {
      Alert.alert("Confirm Absence", "Mark this student absent?", [
        { text: "Cancel", style: "cancel" },
        { text: "Yes", onPress: confirmAction },
      ]);
    }
  };

  // ✅ TOTAL CALCULATION
  const getTotal = (student) => {
    return (student.payments || [])
      .filter((p) => p.periodId === periodId)
      .reduce((sum, p) => sum + Number(p.amount), 0);
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#121212" }}>
      <Text style={{ color: "white", fontSize: 22 }}>
        💰 {period?.name}
      </Text>

      <Text style={{ color: "#4caf50" }}>
        Target: ${period?.target}
      </Text>

      <Text style={{ color: "#ff9800", marginBottom: 15 }}>
        Daily Fare: ${period?.dailyFare || 0}
      </Text>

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
            <Text style={{ color: "white", fontSize: 16 }}>
              👤 {item.name}
            </Text>

            <Text style={{ color: "#4caf50", marginTop: 5 }}>
              Total This Period: ${getTotal(item)}
            </Text>

            <TextInput
              placeholder="Enter payment"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={amounts[item.id] || ""}
              onChangeText={(text) =>
                setAmounts({
                  ...amounts,
                  [item.id]: text,
                })
              }
              style={{
                backgroundColor: "#333",
                color: "white",
                padding: 10,
                borderRadius: 6,
                marginTop: 8,
              }}
            />

            <TouchableOpacity
              onPress={() => addPayment(item.id)}
              style={{
                marginTop: 8,
                backgroundColor: "#28a745",
                padding: 10,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: "white", textAlign: "center" }}>
                Add Payment
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => markAbsent(item.id)}
              style={{
                marginTop: 8,
                backgroundColor: "#f44336",
                padding: 10,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: "white", textAlign: "center" }}>
                Mark Absent
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate("StudentDetails", {
                  studentId: item.id,
                  periodId,
                })
              }
              style={{
                marginTop: 8,
                backgroundColor: "#2196f3",
                padding: 10,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: "white", textAlign: "center" }}>
                View Payments
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
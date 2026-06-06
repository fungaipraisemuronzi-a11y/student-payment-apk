import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STUDENTS_KEY = "students_list";
const PERIOD_KEY = "periods_list";

export default function StudentDetailsScreen({ route }) {
  const { studentId, periodId } = route.params;

  const [students, setStudents] = useState([]);
  const [periods, setPeriods] = useState([]);

  const [editingPayment, setEditingPayment] = useState(null);
  const [editAmount, setEditAmount] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const studentsData = await AsyncStorage.getItem(STUDENTS_KEY);
    const periodsData = await AsyncStorage.getItem(PERIOD_KEY);

    if (studentsData) setStudents(JSON.parse(studentsData));
    if (periodsData) setPeriods(JSON.parse(periodsData));
  };

  const saveStudents = async (data) => {
    await AsyncStorage.setItem(
      STUDENTS_KEY,
      JSON.stringify(data)
    );
  };

  const currentStudent = students.find(
    (s) => s.id === studentId
  );

  const period = periods.find((p) => p.id === periodId);

  const payments =
    (currentStudent?.payments || []).filter(
      (p) => p.periodId === periodId
    );

  const absences =
    (currentStudent?.absences || []).filter(
      (a) => a.periodId === periodId
    );

  const totalPaid = payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );

  const absenceDeduction =
    absences.length * (period?.dailyFare || 0);

  const adjustedTarget =
    (period?.target || 0) - absenceDeduction;

  const balance = adjustedTarget - totalPaid;

  const saveEdit = async () => {
    const updated = students.map((s) => {
      if (s.id === studentId) {
        return {
          ...s,
          payments: (s.payments || []).map((p) =>
            p.id === editingPayment.id
              ? { ...p, amount: Number(editAmount) }
              : p
          ),
        };
      }
      return s;
    });

    await saveStudents(updated);
    setStudents(updated);

    setEditingPayment(null);
    setEditAmount("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#121212", padding: 20 }}>
      <Text style={{ color: "white", fontSize: 24 }}>
        {currentStudent?.name}
      </Text>

      <Text style={{ color: "#4caf50" }}>
        Total Paid: ${totalPaid}
      </Text>

      <Text style={{ color: "#f44336" }}>
        Absent Days: {absences.length}
      </Text>

      <Text style={{ color: "#f44336" }}>
        Deduction: ${absenceDeduction}
      </Text>

      <Text style={{ color: "#00e676", fontSize: 18 }}>
        Adjusted Target: ${adjustedTarget}
      </Text>

      <Text style={{ color: "#00bfff", fontSize: 18, marginBottom: 20 }}>
        Balance: ${balance}
      </Text>

      {/* EDIT PAYMENT */}
      {editingPayment && (
        <View style={{ backgroundColor: "#1e1e1e", padding: 10 }}>
          <Text style={{ color: "white" }}>Edit Payment</Text>

          <TextInput
            value={editAmount}
            onChangeText={setEditAmount}
            keyboardType="numeric"
            style={{
              backgroundColor: "#333",
              color: "white",
              padding: 10,
              marginTop: 10,
            }}
          />

          <TouchableOpacity onPress={saveEdit}>
            <Text style={{ color: "#2196f3", marginTop: 10 }}>
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ABSENCE HISTORY (VIEW ONLY) */}
      <Text style={{ color: "white", fontSize: 18, marginTop: 15 }}>
        Absence History
      </Text>

      {absences.map((absence) => (
        <View
          key={absence.id}
          style={{
            backgroundColor: "#2a1a1a",
            padding: 10,
            marginTop: 8,
          }}
        >
          <Text style={{ color: "#f44336" }}>
            Absent on {absence.date}
          </Text>
        </View>
      ))}

      {/* PAYMENT HISTORY */}
      <Text style={{ color: "white", fontSize: 18, marginTop: 15 }}>
        Payment History
      </Text>

      <FlatList
        data={payments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#1e1e1e",
              padding: 12,
              marginTop: 10,
            }}
          >
            <Text style={{ color: "white" }}>
              Amount: ${item.amount}
            </Text>

            <Text style={{ color: "#aaa" }}>
              Date: {item.date}
            </Text>

            <TouchableOpacity
              onPress={() => {
                setEditingPayment(item);
                setEditAmount(String(item.amount));
              }}
            >
              <Text style={{ color: "#2196f3", marginTop: 5 }}>
                Edit Payment
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
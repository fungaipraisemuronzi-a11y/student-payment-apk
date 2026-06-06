import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "students_list";
const PERIOD_KEY = "periods_list";

export default function PaymentsScreen({ route }) {
  const { studentId } = route.params;

  const [students, setStudents] = useState([]);
  const [periods, setPeriods] = useState([]);

  const [editingPayment, setEditingPayment] = useState(null);
  const [editAmount, setEditAmount] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const studentsData = await AsyncStorage.getItem(STORAGE_KEY);
    const periodsData = await AsyncStorage.getItem(PERIOD_KEY);

    if (studentsData) setStudents(JSON.parse(studentsData));
    if (periodsData) setPeriods(JSON.parse(periodsData));
  };

  const save = async (data) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const student = students.find((s) => s.id === studentId);

  // 💰 TOTAL PAYMENTS
  const getTotalPayments = () => {
    if (!student?.payments) return 0;

    return student.payments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );
  };

  // ✏️ START EDIT
  const startEdit = (item) => {
    setEditingPayment(item);
    setEditAmount(String(item.amount));
  };

  // ✏️ UPDATE PAYMENT
  const updatePayment = () => {
    const updated = students.map((s) => {
      if (s.id === studentId) {
        return {
          ...s,
          payments: s.payments.map((p) =>
            p.id === editingPayment.id
              ? { ...p, amount: Number(editAmount) }
              : p
          ),
        };
      }
      return s;
    });

    setStudents(updated);
    save(updated);
    setEditingPayment(null);
    setEditAmount("");
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#121212" }}>
      
      {/* TITLE */}
      <Text style={{ color: "white", fontSize: 22 }}>
        Payments for {student?.name}
      </Text>

      {/* TOTAL */}
      <Text style={{ color: "#4caf50", marginTop: 5 }}>
        Total Paid: {getTotalPayments()}
      </Text>

      {/* EDIT BOX */}
      {editingPayment && (
        <View
          style={{
            marginTop: 15,
            padding: 10,
            backgroundColor: "#1e1e1e",
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "white", marginBottom: 5 }}>
            Edit Payment
          </Text>

          <TextInput
            value={editAmount}
            onChangeText={setEditAmount}
            keyboardType="numeric"
            style={{
              backgroundColor: "#333",
              color: "white",
              padding: 10,
              borderRadius: 8,
              marginBottom: 10,
            }}
          />

          <TouchableOpacity
            onPress={updatePayment}
            style={{
              backgroundColor: "#2196f3",
              padding: 10,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "white", textAlign: "center" }}>
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* LIST */}
      <FlatList
        data={student?.payments || []}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => {
          const period = periods.find((p) => p.id === item.periodId);

          return (
            <View
              style={{
                marginTop: 10,
                padding: 10,
                backgroundColor: "#1e1e1e",
                borderRadius: 8,
              }}
            >
              <Text style={{ color: "#aaa" }}>
                💵 {item.amount} - {item.date}
              </Text>

              <Text style={{ color: "#4caf50" }}>
                📅 {period ? period.name : "No period"}
              </Text>

              {/* EDIT BUTTON */}
              <TouchableOpacity onPress={() => startEdit(item)}>
                <Text style={{ color: "#00bfff", marginTop: 5 }}>
                  Edit Payment
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}
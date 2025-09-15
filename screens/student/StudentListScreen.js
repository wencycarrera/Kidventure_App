import React, { useEffect, useState } from "react";
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../backend/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

export default function StudentListScreen({ navigation }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const snapshot = await getDocs(collection(db, "students"));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setStudents(data);
      } catch (error) {
        console.log("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#4caf50" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Students List</Text>

      {students.length === 0 ? (
        <Text style={styles.noStudents}>No students found.</Text>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.studentCard} 
              onPress={() => navigation.navigate("StudentProfile", { studentId: item.id })} // ✅ pass studentId
            >
              <Ionicons name="person-outline" size={24} color="#4caf50" style={{ marginRight: 10 }} />
              <Text style={styles.studentName}>{item.fullName || item.email}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFFDE7" },
  title: { fontSize: 24, fontWeight: "bold", color: "#4caf50", textAlign: "center", marginBottom: 20 },
  noStudents: { fontSize: 16, color: "#888", textAlign: "center", marginTop: 20 },
  studentCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#E8F5E9", padding: 15, borderRadius: 10, marginBottom: 10 },
  studentName: { fontSize: 16, fontWeight: "bold", color: "#2E7D32" },
});

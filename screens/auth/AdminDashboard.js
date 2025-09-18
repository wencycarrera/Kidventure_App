// frontend/screens/admin/AdminDashboard.js
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../backend/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

export default function AdminDashboard({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [studentsCount, setStudentsCount] = useState(0);
  const [teachersCount, setTeachersCount] = useState(0);
  const [activitiesCount, setActivitiesCount] = useState(0);

  const fetchCounts = async () => {
    setLoading(true);
    try {
      const studentsSnap = await getDocs(collection(db, "students"));
      setStudentsCount(studentsSnap.size);

      const teachersSnap = await getDocs(collection(db, "teachers"));
      setTeachersCount(teachersSnap.size);

      const activitiesSnap = await getDocs(collection(db, "teacherActivities"));
      setActivitiesCount(activitiesSnap.size);
    } catch (error) {
      console.log(error);
    }
    setLoading(false);
  };

  useEffect(() => { fetchCounts(); }, []);

  if (loading) return <ActivityIndicator size="large" color="#FF7043" style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>

      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("ManageStudents")}>
        <Text style={styles.cardTitle}>Students</Text>
        <Text style={styles.cardCount}>{studentsCount}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("ManageTeachers")}>
        <Text style={styles.cardTitle}>Teachers</Text>
        <Text style={styles.cardCount}>{teachersCount}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("ManageActivities")}>
        <Text style={styles.cardTitle}>Activities</Text>
        <Text style={styles.cardCount}>{activitiesCount}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back-outline" size={24} color="#FFF" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center", backgroundColor: "#FFFDE7", flexGrow: 1 },
  title: { fontSize: 28, fontWeight: "bold", color: "#FF7043", marginBottom: 30 },
  card: { width: "100%", padding: 20, backgroundColor: "#FFCA28", borderRadius: 15, marginBottom: 15, alignItems: "center" },
  cardTitle: { fontSize: 20, fontWeight: "bold", color: "#333" },
  cardCount: { fontSize: 26, fontWeight: "bold", color: "#FFF", marginTop: 5 },
  backButton: { flexDirection: "row", alignItems: "center", marginTop: 20, padding: 12, backgroundColor: "#FF7043", borderRadius: 12 },
  backText: { color: "#FFF", fontWeight: "bold", marginLeft: 5 },
});

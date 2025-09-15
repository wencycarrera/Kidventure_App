// frontend/screens/student/ProgressScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, FlatList } from "react-native";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../backend/firebaseConfig";
import { ProgressBar } from "react-native-paper"; // or custom View bar

export default function ProgressScreen({ route }) {
  const studentId = route.params?.studentId || "AIvc9xbh6dZ6e9TRgJ3rfo8cyT73"; 
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Example lessons/exercises structure
  const lessons = [
    { id: "lesson1", title: "Counting & Number Visualization", type: "Lesson" },
    { id: "lesson2", title: "Ordering & Comparing Numbers", type: "Lesson" },
    { id: "exercise1", title: "Counting Exercise", type: "Exercise" },
    { id: "exercise2", title: "Ordering Exercise", type: "Exercise" },
    { id: "exercise3", title: "Ordinal Exercise", type: "Exercise" },
  ];

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const docRef = doc(db, "students", studentId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setStudent(docSnap.data());
        } else {
          console.log("No such student!");
        }
      } catch (error) {
        console.log("Error fetching student:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [studentId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF7043" />
      </View>
    );
  }

  if (!student) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Student data not found.</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    // Fetch progress from student data, e.g., student.progress.lesson1 = 0.3
    const progress = student.progress?.[item.id] || 0;

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardType}>{item.type}</Text>
        <ProgressBar progress={progress} color="#FF7043" style={styles.progressBar} />
        <Text style={styles.progressText}>{Math.round(progress * 100)}% done</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Progress of {student.fullName}</Text>
      <FlatList
        data={lessons}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFFDE7" },
  title: { fontSize: 22, fontWeight: "bold", color: "#FF7043", textAlign: "center", marginBottom: 20 },
  errorText: { fontSize: 18, color: "red", textAlign: "center" },
  card: {
    backgroundColor: "#F3E5F5",
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#6A1B9A" },
  cardType: { fontSize: 14, color: "#512DA8", marginBottom: 10 },
  progressBar: { height: 10, borderRadius: 5, marginBottom: 5 },
  progressText: { fontSize: 14, color: "#6A1B9A", textAlign: "right" },
});

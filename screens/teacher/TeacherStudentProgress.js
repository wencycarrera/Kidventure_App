import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { doc, getDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../backend/firebaseConfig";

export default function TeacherStudentProgress({ route }) {
  const studentId = route.params?.studentId; // passed from teacher view
  const [student, setStudent] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch student info
        const studentRef = doc(db, "students", studentId);
        const studentSnap = await getDoc(studentRef);
        if (studentSnap.exists()) {
          setStudent(studentSnap.data());
        } else {
          console.log("Student not found");
        }

        // Fetch student progress
        const progressRef = collection(db, "studentProgress");
        const q = query(progressRef, where("studentId", "==", studentId));
        const querySnapshot = await getDocs(q);
        const progressData = querySnapshot.docs.map(doc => doc.data());
        setProgress(progressData);
      } catch (error) {
        console.log("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
        <Text style={styles.errorText}>Student not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{student.fullName}'s Progress</Text>

      {progress.length === 0 ? (
        <Text style={styles.noDataText}>No progress recorded yet.</Text>
      ) : (
        progress.map((item, idx) => (
          <View key={idx} style={styles.progressItem}>
            <Text style={styles.lessonName}>{item.lessonName}</Text>
            <Text>Completed: {item.completed ? "Yes ✅" : "No ❌"}</Text>
            <Text>Score: {item.score ?? "N/A"}</Text>
            <Text>Date: {item.date ?? "N/A"}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#FFFDE7",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF7043",
    marginBottom: 20,
    textAlign: "center",
  },
  progressItem: {
    width: "100%",
    backgroundColor: "#FFA726",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  lessonName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 5,
  },
  noDataText: {
    fontSize: 16,
    color: "#333",
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: "red",
  },
});

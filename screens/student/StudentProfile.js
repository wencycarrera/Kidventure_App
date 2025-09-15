import React, { useEffect, useState, useCallback } from "react";
import { 
  View, Text, StyleSheet, ActivityIndicator, Alert, ScrollView, Image, TouchableOpacity 
} from "react-native";
import { db } from "../../backend/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

export default function StudentProfile({ route, navigation }) {
  const { studentId } = route.params; // ✅ get studentId from navigation
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    try {
      const docRef = doc(db, "students", studentId); // fetch student by ID
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setStudent(docSnap.data());
      } else {
        Alert.alert("Error", "Student profile not found!");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to fetch student profile");
    }
    setLoading(false);
  }, [studentId]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} color="#FFA726" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/pic.jpg")} // Replace with avatar if available
          style={styles.avatar}
        />
        <Text style={styles.name}>{student.fullName}</Text>
      </View>

      {/* Personal Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Personal Information</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Age:</Text>
          <Text style={styles.value}>{student.age || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Gender:</Text>
          <Text style={styles.value}>{student.gender || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Birthday:</Text>
          <Text style={styles.value}>{student.birthday || "N/A"}</Text>
        </View>
      </View>

      {/* Academic Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Academic Information</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Grade:</Text>
          <Text style={styles.value}>{student.grade || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Section:</Text>
          <Text style={styles.value}>{student.section || "N/A"}</Text>
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contact Information</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Parent / Guardian:</Text>
          <Text style={styles.value}>{student.parentName || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Parent Email:</Text>
          <Text style={styles.value}>{student.email || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Phone Number:</Text>
          <Text style={styles.value}>{student.phoneNumber || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Address:</Text>
          <Text style={styles.value}>{student.address || "N/A"}</Text>
        </View>
      </View>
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
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: "#FFA726",
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  card: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF7043",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#555",
  },
  value: {
    fontSize: 16,
    color: "#333",
    maxWidth: "60%",
    textAlign: "right",
  },
});

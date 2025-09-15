  // frontend/screens/teacher/TeacherDashboard.js
  import React, { useEffect, useState } from "react";
  import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, Dimensions } from "react-native";
  import { collection, onSnapshot, query, where } from "firebase/firestore";
  import { signOut } from "firebase/auth";
  import { auth, db } from "../../backend/firebaseConfig";
  import { Ionicons } from "@expo/vector-icons";

  const windowWidth = Dimensions.get("window").width;

  export default function TeacherDashboard({ navigation }) {
    const [students, setStudents] = useState([]);
    const [submissions, setSubmissions] = useState([]); // new: all submitted activities
    const [menuVisible, setMenuVisible] = useState(false);

    // 🔹 Realtime listener for students
    useEffect(() => {
      const unsubscribe = onSnapshot(collection(db, "students"), (snapshot) => {
        const studentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setStudents(studentsData);
      });
      return () => unsubscribe();
    }, []);

    // 🔹 Realtime listener for submitted activities
    useEffect(() => {
      const unsubscribe = onSnapshot(collection(db, "submissions"), (snapshot) => {
        const submissionsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSubmissions(submissionsData);
      });
      return () => unsubscribe();
    }, []);

    // 🔹 Logout
    const handleLogout = async () => {
      await signOut(auth);
      navigation.replace("TeacherLogin");
    };

    // 🔹 Dashboard grid menu items
    const menuItems = [
      { name: "Students", action: () => navigation.navigate("StudentListScreen"), color: "#4caf50", icon: "people-outline" },
      { name: "Activities", action: () => navigation.navigate("TeacherActivities"), color: "#9C27B0", icon: "list-outline" },
      { name: "Progress / Scores", action: () => navigation.navigate("TeacherStudentProgress"), color: "#FF9800", icon: "stats-chart-outline" },
    ];

    const renderSubmission = ({ item }) => {
      const student = students.find(s => s.id === item.studentId);
      return (
        <View style={styles.submissionCard}>
          <Text style={styles.submissionText}><Text style={{fontWeight:'bold'}}>{student?.fullName || 'Unknown Student'}</Text> submitted <Text style={{fontWeight:'bold'}}>{item.activityTitle}</Text></Text>
          <Text style={styles.submissionScore}>Score: {item.score}/{item.totalScore}</Text>
        </View>
      );
    };

    return (
      <View style={{ flex: 1, backgroundColor: "#FFFDE7" }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Teacher Dashboard</Text>
          <TouchableOpacity onPress={() => setMenuVisible(true)}>
            <Ionicons name="menu" size={32} color="#FF7043" />
          </TouchableOpacity>
        </View>

        {/* Grid Menu */}
        <FlatList
          data={menuItems}
          numColumns={2}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.gridButton, { backgroundColor: item.color }]}
              onPress={item.action}
            >
              <Ionicons name={item.icon} size={36} color="#FFF" />
              <Text style={styles.gridText}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />

        {/* Submitted Activities */}
        <View style={{ padding: 20 }}>
          <Text style={styles.sectionTitle}>Submitted Activities</Text>
          {submissions.length > 0 ? (
            <FlatList
              data={submissions}
              keyExtractor={(item) => item.id}
              renderItem={renderSubmission}
            />
          ) : (
            <Text style={{ color: "#888", marginTop: 10 }}>No submitted activities yet.</Text>
          )}
        </View>

        {/* Hamburger Menu Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={menuVisible}
          onRequestClose={() => setMenuVisible(false)}
        >
         <TouchableOpacity style={styles.modalOverlay} onPress={() => setMenuVisible(false)} />
          <View style={styles.menuContainer}>
            <Text style={styles.menuTitle}>Menu</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate("TeacherProfile");
                setMenuVisible(false);
              }}
            >
              <Ionicons name="person-outline" size={20} color="#FF7043" />
              <Text style={styles.menuText}> Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate("TeacherSettings");
                setMenuVisible(false);
              }}
            >
              <Ionicons name="settings-outline" size={20} color="#FF7043" />
              <Text style={styles.menuText}> Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color="red" />
              <Text style={[styles.menuText, { color: "red" }]}> Logout</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </View>
    );
  }

  const styles = StyleSheet.create({
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20 },
    title: { fontSize: 24, fontWeight: "bold", color: "#FF7043" },
    grid: { paddingHorizontal: 10, justifyContent: "center", alignItems: "center" },
    gridButton: { width: windowWidth / 2 - 30, height: windowWidth / 2 - 30, margin: 10, borderRadius: 15, justifyContent: "center", alignItems: "center" },
    gridText: { color: "#FFF", fontSize: 16, fontWeight: "bold", marginTop: 10, textAlign: "center" },
    emptyText: { textAlign: "center", marginTop: 20, color: "#888", fontSize: 16 },
    sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#6A1B9A", marginBottom: 10 },
    submissionCard: { backgroundColor: "#E1BEE7", padding: 12, borderRadius: 12, marginBottom: 10 },
    submissionText: { fontSize: 16, color: "#512DA8" },
    submissionScore: { fontSize: 14, color: "#6A1B9A", marginTop: 5 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
    menuContainer: { position: "absolute", right: 0, top: 0, width: 220, height: "100%", backgroundColor: "#FFF", padding: 20, elevation: 10, shadowColor: "#000", shadowOffset: { width: -2, height: 0 }, shadowOpacity: 0.3, shadowRadius: 4, justifyContent: "flex-start" },
    menuTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20, color: "#FF7043" },
    menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
    menuText: { fontSize: 18, marginLeft: 8, color: "#000" },
  });

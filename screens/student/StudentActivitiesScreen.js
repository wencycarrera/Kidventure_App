import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../backend/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

export default function StudentActivities({ navigation }) {
  const [activities, setActivities] = useState([]);
  const activitiesRef = collection(db, "teacherActivities");

  // Fetch activities from Firestore
  const fetchActivities = async () => {
    try {
      const snapshot = await getDocs(activitiesRef);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActivities(data);
    } catch (error) {
      console.log("Error fetching activities:", error);
      Alert.alert("Error", "Failed to load activities");
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const renderActivity = ({ item }) => (
    <TouchableOpacity
      style={styles.activityCard}
      onPress={() => Alert.alert(`Opening ${item.title}`)}
    >
      <Ionicons name="document-text-outline" size={24} color="#FFF" style={{ marginRight: 10 }} />
      <Text style={styles.activityText}>{item.title} ({item.type})</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="#FF7043" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Student Activities</Text>

      {activities.length > 0 ? (
        <FlatList
          data={activities}
          keyExtractor={item => item.id}
          renderItem={renderActivity}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        <Text style={{ color: "#888", marginTop: 20 }}>No activities available yet.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFFDE7" },
  backButton: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  backText: { marginLeft: 5, color: "#FF7043", fontSize: 16, fontWeight: "bold" },
  title: { fontSize: 26, fontWeight: "bold", color: "#FF7043", marginBottom: 20, textAlign: "center" },
  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#9C27B0",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  activityText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});

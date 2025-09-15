import React, { useState, useEffect } from "react";
import { 
  View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Alert, FlatList, Modal 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { db, auth } from "../../backend/firebaseConfig";
import { 
  collection, addDoc, getDocs, updateDoc, doc, deleteDoc, serverTimestamp, writeBatch, query, where 
} from "firebase/firestore";

export default function TeacherActivities({ navigation }) {
  const [activities, setActivities] = useState([]);
  const [newActivity, setNewActivity] = useState("");
  const [activityType, setActivityType] = useState("Lesson"); // Lesson / Exercise / Mix & Match 
  const [editingActivity, setEditingActivity] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [pairs, setPairs] = useState([{ item: "", target: "" }]); // For Mix & Match

  const activitiesRef = collection(db, "teacherActivities");

  // Fetch activities
  const fetchActivities = async () => {
    try {
      const snapshot = await getDocs(activitiesRef);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActivities(data);
    } catch (error) {
      console.log("Error fetching activities:", error);
    }
  };

  useEffect(() => { fetchActivities(); }, []);

  // Add or update activity
  const handleSaveActivity = async () => {
    if (!newActivity.trim()) return Alert.alert("Please enter activity title");

    try {
      const activityData = {
        title: newActivity,
        type: activityType,
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      };

      // Include pairs only if Mix & Match
      if (activityType === "Mix & Match") {
        activityData.pairs = pairs.map(p => ({ ...p, matched: false }));
      }

      let savedActivity = null;

      if (editingActivity) {
        const activityDoc = doc(db, "teacherActivities", editingActivity.id);
        await updateDoc(activityDoc, activityData);
        savedActivity = { id: editingActivity.id, ...activityData };
        Alert.alert("Activity updated", `${newActivity} has been updated`);
      } else {
        const docRef = await addDoc(activitiesRef, activityData);
        savedActivity = { id: docRef.id, ...activityData };
        Alert.alert("Activity created", `${newActivity} has been added to students' dashboard`);
      }

      // Reset modal state
      setNewActivity("");
      setActivityType("Lesson");
      setPairs([{ item: "", target: "" }]);
      setEditingActivity(null);
      setModalVisible(false);

      // Update local activities state immediately
      setActivities(prev => editingActivity 
        ? prev.map(a => a.id === editingActivity.id ? savedActivity : a)
        : [...prev, savedActivity]
      );

      return savedActivity; // Return the created/updated activity
    } catch (error) {
      console.log("Error saving activity:", error);
      Alert.alert("Error", "Failed to save activity");
      return null;
    }
  };

  // Delete activity and remove from studentProgress
  const handleDeleteActivity = async (id) => {
    try {
      await deleteDoc(doc(db, "teacherActivities", id));

      // Delete from studentProgress
      const progressQuery = query(collection(db, "studentProgress"), where("activityId", "==", id));
      const snapshot = await getDocs(progressQuery);
      const batch = writeBatch(db);
      snapshot.forEach(docSnap => batch.delete(doc(db, "studentProgress", docSnap.id)));
      await batch.commit();

      Alert.alert("Deleted", "Activity and all student progress removed");
      setActivities(prev => prev.filter(a => a.id !== id)); // Remove from local state
    } catch (error) {
      console.log("Error deleting activity:", error);
      Alert.alert("Error", "Failed to delete activity");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back-outline" size={24} color="#FFF" />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Teacher Activities</Text>

      <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
        <Text style={styles.addButtonText}>+ Create Activity</Text>
      </TouchableOpacity>

      <View style={styles.activitiesContainer}>
        {activities.length > 0 ? (
          <FlatList
            data={activities}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.activityRow}>
                <TouchableOpacity
                  style={[styles.button, { flex: 1 }]}
                  onPress={() => Alert.alert(`Opening ${item.title}`)}
                >
                  <Ionicons name="document-text-outline" size={24} color="#FFF" style={{ marginRight: 10 }} />
                  <Text style={styles.buttonText}>{item.title} ({item.type})</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setEditingActivity(item);
                    setNewActivity(item.title);
                    setActivityType(item.type);
                    setPairs(item.pairs || [{ item: "", target: "" }]);
                    setModalVisible(true);
                  }}
                >
                  <Ionicons name="pencil-outline" size={20} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteActivity(item.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            )}
          />
        ) : (
          <Text style={{ color: "#888", marginTop: 10 }}>No activities created yet.</Text>
        )}
      </View>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{editingActivity ? "Edit Activity" : "Create Activity"}</Text>

            <TextInput
              style={styles.input}
              placeholder="Activity Title"
              value={newActivity}
              onChangeText={setNewActivity}
            />

            <TextInput
              style={styles.input}
              placeholder="Type (Lesson / Exercise / Mix & Match)"
              value={activityType}
              onChangeText={setActivityType}
            />

            {/* Mix & Match Pairs */}
            {activityType === "Mix & Match" && (
              <ScrollView style={{ maxHeight: 150, marginBottom: 10 }}>
                {pairs.map((pair, index) => (
                  <View key={index} style={{ flexDirection: "row", marginBottom: 5 }}>
                    <TextInput
                      style={[styles.input, { flex: 1, marginRight: 5 }]}
                      placeholder="Item"
                      value={pair.item}
                      onChangeText={(text) => {
                        const newPairs = [...pairs];
                        newPairs[index].item = text;
                        setPairs(newPairs);
                      }}
                    />
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      placeholder="Target"
                      value={pair.target}
                      onChangeText={(text) => {
                        const newPairs = [...pairs];
                        newPairs[index].target = text;
                        setPairs(newPairs);
                      }}
                    />
                    <TouchableOpacity
                      style={{ justifyContent: "center", padding: 5 }}
                      onPress={() => setPairs(pairs.filter((_, i) => i !== index))}
                    >
                      <Ionicons name="trash-outline" size={20} color="#E53935" />
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={{ backgroundColor: "#03A9F4", padding: 8, borderRadius: 8 }}
                  onPress={() => setPairs([...pairs, { item: "", target: "" }])}
                >
                  <Text style={{ color: "#FFF", textAlign: "center" }}>+ Add Pair</Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveActivity}>
              <Text style={styles.saveButtonText}>{editingActivity ? "Update" : "Save"}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => { setModalVisible(false); setEditingActivity(null); setPairs([{ item: "", target: "" }]); }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#FFFDE7", flexGrow: 1 },
  title: { fontSize: 26, fontWeight: "bold", color: "#FF7043", marginBottom: 20, textAlign: "center" },
  addButton: { backgroundColor: "#03A9F4", padding: 12, borderRadius: 10, marginBottom: 15 },
  addButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  activitiesContainer: { marginBottom: 25 },
  activityRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  button: { flexDirection: "row", alignItems: "center", backgroundColor: "#9C27B0", padding: 12, borderRadius: 12 },
  buttonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  editButton: { backgroundColor: "#FFA726", padding: 8, borderRadius: 10, marginLeft: 5 },
  deleteButton: { backgroundColor: "#E53935", padding: 8, borderRadius: 10, marginLeft: 5 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContainer: { width: "90%", backgroundColor: "#FFF", borderRadius: 15, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#FF7043", marginBottom: 15, textAlign: "center" },
  input: { backgroundColor: "#F1F1F1", borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 16 },
  saveButton: { backgroundColor: "#03A9F4", padding: 12, borderRadius: 10, marginBottom: 10 },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  cancelButton: { padding: 12, borderRadius: 10, backgroundColor: "#BDBDBD" },
  cancelButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  backButton: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  backButtonText: { color: "#FFF", fontWeight: "bold", fontSize: 16, marginLeft: 5 }
});

import React, { useState, useEffect } from "react";
import { 
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, FlatList, Modal, Switch 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker"; // <-- install @react-native-picker/picker
import { db, auth } from "../../backend/firebaseConfig";
import { 
  collection, addDoc, getDocs, updateDoc, doc, deleteDoc, serverTimestamp 
} from "firebase/firestore";

export default function TeacherActivities({ navigation }) {
  const [activities, setActivities] = useState([]);
  const [newActivity, setNewActivity] = useState("");
  const [activityType, setActivityType] = useState("Word Problems");
  const [editingActivity, setEditingActivity] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const activitiesRef = collection(db, "teacherActivities");

  const fetchActivities = async () => {
    try {
      const snapshot = await getDocs(activitiesRef);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActivities(data);
    } catch (error) {
      console.log("Error fetching activities:", error);
      Alert.alert("Error", "Failed to fetch activities");
    }
  };

  useEffect(() => { fetchActivities(); }, []);

  const handleSaveActivity = async () => {
    if (!newActivity.trim()) return Alert.alert("Please enter activity title");

    try {
      const activityData = {
        title: newActivity,
        type: activityType,
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        active: true,
        materials: [],
      };

      let savedActivity = null;

      if (editingActivity) {
        const activityDoc = doc(db, "teacherActivities", editingActivity.id);
        await updateDoc(activityDoc, activityData);
        savedActivity = { id: editingActivity.id, ...activityData };
        Alert.alert("Activity updated", `${newActivity} has been updated`);
      } else {
        const docRef = await addDoc(activitiesRef, activityData);
        savedActivity = { id: docRef.id, ...activityData };
        Alert.alert("Activity created", `${newActivity} has been added`);
      }

      setNewActivity("");
      setActivityType("Word Problems");
      setEditingActivity(null);
      setModalVisible(false);

      setActivities(prev => editingActivity 
        ? prev.map(a => a.id === editingActivity.id ? savedActivity : a)
        : [...prev, savedActivity]
      );

    } catch (error) {
      console.log("Error saving activity:", error);
      Alert.alert("Error", "Failed to save activity");
    }
  };

  const handleDeleteActivity = async (id) => {
    try {
      await deleteDoc(doc(db, "teacherActivities", id));
      Alert.alert("Deleted", "Activity removed");
      setActivities(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.log("Error deleting activity:", error);
      Alert.alert("Error", "Failed to delete activity");
    }
  };

  const toggleActive = async (activity) => {
    try {
      const activityDoc = doc(db, "teacherActivities", activity.id);
      await updateDoc(activityDoc, { active: !activity.active });
      setActivities(prev => prev.map(a => a.id === activity.id ? { ...a, active: !a.active } : a));
    } catch (error) {
      console.log("Error toggling activity:", error);
      Alert.alert("Error", "Failed to update activity status");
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

      {/* Create Activity Button */}
      <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
        <Text style={styles.addButtonText}>+ Create Activity</Text>
      </TouchableOpacity>

      {/* Activities List */}
      <View style={styles.activitiesContainer}>
        {activities.length > 0 ? (
          <FlatList
            data={activities}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.activityRow}>
                <TouchableOpacity
                  style={[styles.button, { flex: 1 }]}
                  onPress={() => Alert.alert(`${item.title} clicked`)}
                >
                  <Ionicons name="document-text-outline" size={24} color="#FFF" style={{ marginRight: 10 }} />
                  <Text style={styles.buttonText}>
                    {item.title} ({item.type}) {item.active ? "[Active]" : "[Inactive]"}
                  </Text>
                </TouchableOpacity>

                <Switch
                  value={item.active}
                  onValueChange={() => toggleActive(item)}
                  trackColor={{ false: "#BDBDBD", true: "#4CAF50" }}
                  thumbColor="#FFF"
                  style={{ marginHorizontal: 5 }}
                />

                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => {
                    setEditingActivity(item);
                    setNewActivity(item.title);
                    setActivityType(item.type);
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

      {/* Create/Edit Activity Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{editingActivity ? "Edit Activity" : "Create Activity"}</Text>

            <Text style={{ marginBottom: 5 }}>Activity Title:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter title"
              value={newActivity}
              onChangeText={setNewActivity}
            />

            <Text style={{ marginBottom: 5 }}>Activity Type:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={activityType}
                onValueChange={(itemValue) => setActivityType(itemValue)}
              >
                <Picker.Item label="Word Problems" value="Word Problems" />
                <Picker.Item label="Addition" value="Addition" />
                <Picker.Item label="Subtraction" value="Subtraction" />
                <Picker.Item label="Multiplication" value="Multiplication" />
                <Picker.Item label="Division" value="Division" />
              </Picker>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveActivity}>
              <Text style={styles.saveButtonText}>{editingActivity ? "Update" : "Save"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => { setModalVisible(false); setEditingActivity(null); }}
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
  activityRow: { flexDirection: "row", alignItems: "center", marginBottom: 10, backgroundColor: "#9C27B0", borderRadius: 12, padding: 10 },
  button: { flexDirection: "row", alignItems: "center", padding: 10 },
  buttonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  editButton: { backgroundColor: "#FFA726", padding: 6, borderRadius: 10, marginLeft: 5 },
  deleteButton: { backgroundColor: "#E53935", padding: 6, borderRadius: 10, marginLeft: 5 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContainer: { width: "90%", backgroundColor: "#FFF", borderRadius: 15, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: "bold", color: "#FF7043", marginBottom: 15, textAlign: "center" },
  input: { backgroundColor: "#F1F1F1", borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 16 },
  pickerContainer: { backgroundColor: "#F1F1F1", borderRadius: 10, marginBottom: 10 },
  saveButton: { backgroundColor: "#03A9F4", padding: 12, borderRadius: 10, marginBottom: 10 },
  saveButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  cancelButton: { padding: 12, borderRadius: 10, backgroundColor: "#BDBDBD" },
  cancelButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  backButton: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  backButtonText: { color: "#FFF", fontWeight: "bold", fontSize: 16, marginLeft: 5 }
});

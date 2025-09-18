// frontend/screens/teacher/TeacherMaterials.js
import React, { useState, useEffect } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { collection, addDoc, getDocs, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, auth } from "../../backend/firebaseConfig";

export default function TeacherMaterials() {
  const [materials, setMaterials] = useState([]);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const materialsRef = collection(db, "teacherMaterials");

  // 🔹 Fetch existing materials
  const fetchMaterials = async () => {
    try {
      const snapshot = await getDocs(materialsRef);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMaterials(data);
    } catch (error) {
      console.log("Error fetching materials:", error);
    }
  };

  useEffect(() => { fetchMaterials(); }, []);

  // 🔹 Pick file and upload
  const handleUpload = async () => {
    if (!title.trim()) return Alert.alert("Enter a title for the material");

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*", // allow all types (PDF, video, doc, etc.)
      });

      if (result.type === "cancel") return;

      setUploading(true);

      const response = await fetch(result.uri);
      const blob = await response.blob();

      const storageRef = ref(storage, `materials/${Date.now()}_${result.name}`);
      await uploadBytes(storageRef, blob);

      const downloadURL = await getDownloadURL(storageRef);

      // Save metadata to Firestore
      await addDoc(materialsRef, {
        title,
        fileName: result.name,
        url: downloadURL,
        uploadedBy: auth.currentUser.uid,
        uploadedAt: serverTimestamp(),
      });

      Alert.alert("Success", "Material uploaded successfully!");
      setTitle("");
      fetchMaterials();
    } catch (error) {
      console.log("Upload error:", error);
      Alert.alert("Error", "Failed to upload material");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Upload Teaching Materials</Text>

      <TextInput
        style={styles.input}
        placeholder="Material Title"
        value={title}
        onChangeText={setTitle}
      />

      <TouchableOpacity style={styles.uploadButton} onPress={handleUpload} disabled={uploading}>
        <Text style={styles.uploadButtonText}>
          {uploading ? "Uploading..." : "Upload File"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.listHeader}>Uploaded Materials</Text>

      {materials.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20, color: "#888" }}>No materials uploaded yet.</Text>
      ) : (
        <FlatList
          data={materials}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.materialRow}>
              <Ionicons name="document-text-outline" size={24} color="#FF7043" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.materialTitle}>{item.title}</Text>
                <Text style={styles.materialFileName}>{item.fileName}</Text>
              </View>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => { 
                  // Open the material in browser
                  window.open(item.url, "_blank"); 
                }}
              >
                <Ionicons name="eye-outline" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFFDE7" },
  header: { fontSize: 22, fontWeight: "bold", color: "#FF7043", marginBottom: 15 },
  input: { backgroundColor: "#F1F1F1", borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 16 },
  uploadButton: { backgroundColor: "#03A9F4", padding: 12, borderRadius: 10, marginBottom: 20 },
  uploadButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  listHeader: { fontSize: 18, fontWeight: "bold", color: "#FF7043", marginBottom: 10 },
  materialRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, backgroundColor: "#F3E5F5", padding: 10, borderRadius: 10 },
  materialTitle: { fontSize: 16, fontWeight: "bold", color: "#6A1B9A" },
  materialFileName: { fontSize: 14, color: "#512DA8" },
  viewButton: { backgroundColor: "#9C27B0", padding: 8, borderRadius: 8, marginLeft: 10 },
});

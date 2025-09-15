import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const windowWidth = Dimensions.get("window").width;

export default function StudentMenu({ navigation }) {
  const [menuVisible, setMenuVisible] = useState(false);

  const menuItems = [
    { name: "Lessons", screen: "LessonsQ1", color: "#4caf50", icon: "book-outline" },
    { name: "Exercises", screen: "ExerciseQ1", color: "#2196f3", icon: "create-outline" },
    { name: "Progress", screen: "ProgressScreen", color: "#FF9800", icon: "stats-chart-outline" },
    { name: "Activities", screen: "TeacherActivities", color: "#9C27B0", icon: "list-outline" },
  ];

  const handleLogout = () => {
    navigation.replace("StudentLogin");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFDE7" }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Student Dashboard</Text>
        <TouchableOpacity style={styles.hamburger} onPress={() => setMenuVisible(true)}>
          <Ionicons name="menu" size={28} color="#FF7043" />
        </TouchableOpacity>
      </View>

      {/* Grid Buttons */}
      <FlatList
        data={menuItems}
        numColumns={2}
        keyExtractor={(item) => item.name}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.gridButton, { backgroundColor: item.color }]}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Ionicons name={item.icon} size={36} color="#FFF" />
            <Text style={styles.gridText}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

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
              navigation.navigate("StudentProfile");
              setMenuVisible(false);
            }}
          >
            <Ionicons name="person-outline" size={20} color="#FF7043" />
            <Text style={styles.menuText}> Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              navigation.navigate("Settings");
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#FF7043" },
  hamburger: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  grid: {
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  gridButton: {
    width: windowWidth / 2 - 30,
    height: windowWidth / 2 - 30,
    margin: 10,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  gridText: { color: "#FFF", fontSize: 18, fontWeight: "bold", marginTop: 10, textAlign: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  menuContainer: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 220,
    height: "100%",
    backgroundColor: "#FFF",
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    justifyContent: "flex-start",
  },
  menuTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20, color: "#FF7043" },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  menuText: { fontSize: 18, marginLeft: 8, color: "#000" },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function MonitoringScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monitoring Student Activities</Text>
      <Text>Here teachers can see detailed logs and progress of students.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
});

// frontend/screens/student/Q1_Lessons.js
import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const cardWidth = width - 40; // Full width minus padding
const cardHeight = 180; // Taller card

export default function LessonsQ1({ navigation }) {
  const lessons = [
    { label: "Counting & Number Visualization (0–100)", screen: "CountingLesson", icon: "calculator-outline" },
    { label: "Ordering Numbers (0–100)", screen: "OrderingComparingLesson", icon: "swap-vertical-outline" },
    { label: "Comparing Numbers Using >, <, =", screen: "OrderingComparingLesson", icon: "git-compare-outline" },
    { label: "Ordinal Numbers (1st–10th)", screen: "OrdinalLesson", icon: "list-outline" },
    { label: "Place Value & Renaming Numbers", screen: "PlaceValueLesson", icon: "cube-outline" },
    { label: "Skip Counting by 2s, 5s, 10s", screen: "SkipCountingLesson", icon: "trending-up-outline" },
    { label: "Money Recognition (Coins & Bills)", screen: "MoneyRecognitionLesson", icon: "cash-outline" },
  ];

  // Animated opacity refs
  const animatedValues = useRef(lessons.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Fade-in each card with stagger
    const animations = lessons.map((_, i) =>
      Animated.timing(animatedValues[i], {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        delay: i * 150,
      })
    );
    Animated.stagger(100, animations).start();
  }, []);

  const renderItem = ({ item, index }) => (
    <Animated.View style={{ opacity: animatedValues[index] }}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate(item.screen)}
      >
        <Ionicons name={item.icon} size={50} color="#000" style={styles.icon} />
        <Text style={styles.cardText}>{item.label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <FlatList
      data={lessons}
      keyExtractor={(item, index) => index.toString()}
      contentContainerStyle={styles.container}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
  },
  card: {
    backgroundColor: "#FFA726",
    width: cardWidth,
    height: cardHeight,
    borderRadius: 20,
    marginBottom: 5,
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
  },
  icon: {
    marginBottom: 15, // icon is above the text
  },
  cardText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});

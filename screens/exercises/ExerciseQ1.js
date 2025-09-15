// frontend/screens/student/Q1_Exercises.js
import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const cardWidth = width - 40; // Full width
const cardHeight = 180;

export default function ExercisesQ1({ navigation }) {
  const exercises = [
    { label: "Counting Exercise", screen: "CountingExercise", icon: "calculator-outline" },
    { label: "Ordering Exercise", screen: "OrderingExercise", icon: "swap-vertical-outline" },
    { label: "Ordinal Exercise", screen: "OrdinalExercise", icon: "list-outline" },
    { label: "Place Value Exercise", screen: "PlaceValueExercise", icon: "cube-outline" },
    { label: "Skip Counting Exercise", screen: "SkipCountingExercise", icon: "trending-up-outline" },
    { label: "Money Exercise", screen: "MoneyExercise", icon: "cash-outline" },
  ];

  const animatedValues = useRef(exercises.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const animations = exercises.map((_, i) =>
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
      data={exercises}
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
    backgroundColor: "#FF7043",
    width: cardWidth,
    height: cardHeight,
    borderRadius: 20,
    marginBottom: 5,
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
  },
  icon: {
    marginBottom: 15, // Icon above text
  },
  cardText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});

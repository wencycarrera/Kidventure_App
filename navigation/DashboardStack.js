import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import StudentDashboard from "../screens/student/StudentDashboard";
import TeacherDashboard from "../screens/teacher/TeacherDashboard";
import ParentDashboard from "../screens/parent/ParentDashboard";
import ProgressScreen from "../screens/student/ProgressScreen";
import LessonsScreen from "../screens/student/lessons/CountingLesson"; // Example, can add more lessons

const Stack = createStackNavigator();

export default function DashboardStack({ role }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {role === "student" && (
        <>
          <Stack.Screen name="StudentDashboard" component={StudentDashboard} />
          <Stack.Screen name="Progress" component={ProgressScreen} />
          <Stack.Screen name="Lessons" component={LessonsScreen} />
        </>
      )}
      {role === "teacher" && (
        <>
          <Stack.Screen name="TeacherDashboard" component={TeacherDashboard} />
        </>
      )}
      {role === "parent" && (
        <>
          <Stack.Screen name="ParentDashboard" component={ParentDashboard} />
        </>
      )}
    </Stack.Navigator>
  );
}

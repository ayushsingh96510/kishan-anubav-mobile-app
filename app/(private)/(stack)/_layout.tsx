import { Stack } from "expo-router";

export default function ChatLayout() {
  return (
    <Stack screenOptions={{headerShown: false, headerTitle: 'STACK_LAYOUT', animation: "slide_from_right"}}>
      <Stack.Screen name="client-profile" options={{ headerTitle: 'Client Profile', animation: "slide_from_right" }} />
      <Stack.Screen name="user-profile" options={{ headerTitle: 'User Profile', animation: "slide_from_right" }} />
      <Stack.Screen name="connections" options={{ headerTitle: 'Connections', animation: "slide_from_right" }} />
      <Stack.Screen name="conversations" options={{ headerTitle: 'Messages', animation: "slide_from_right" }} />
      <Stack.Screen name="messages/[id]" options={{ headerTitle: 'Chat', animation: "slide_from_right" }} />
      <Stack.Screen name="knowledge" options={{headerTitle: "Knowledge Share", animation: "slide_from_left"}} />
      <Stack.Screen name="seva" options={{ headerTitle: "Kisan Seva Kendra", animation: "slide_from_right" }} />

    </Stack>
  );
}
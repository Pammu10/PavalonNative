
import { AuthProvider } from '@/contexts/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View, StatusBar, StyleSheet } from 'react-native';
import Colors from '@/constants/Colors';
import { SocketProvider } from '@/contexts/SocketContext';
import { VoiceProvider } from '@/contexts/VoiceContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

const InitialLayout = () => {
  const { user, isLoading, isAuthenticating, redirectPath, setRedirectPath } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Wait until both initial loading and any authentication flows are complete.
    if (isLoading || isAuthenticating) {
      return;
    }

    const inAuthGroup = segments[0] === '(tabs)';

    // Handle unauthenticated users
    if (!user) {
      // If they are trying to access a protected route, redirect to login.
      if (inAuthGroup) {
        router.replace('/login');
      }
      return; // Stop here for unauthenticated users.
    }

    // --- Handle authenticated users ---
    
    // Priority 1: A deep link redirect is pending from a recent login.
    if (redirectPath) {
      router.replace(redirectPath as any);
      setRedirectPath(null); // Consume the path so it's not used again.
      return;
    }

    // Priority 2: User is authenticated but on a public route (like /login).
    if (!inAuthGroup) {
      const isJoinRoute = segments[0] === 'join';
      // Don't redirect from the join page, but do redirect from /login etc.
      if (!isJoinRoute) {
        router.replace('/(tabs)/lobby');
      }
    }
    // If user is authenticated and in the auth group with no redirect, they are in the right place.
  }, [user, isLoading, isAuthenticating, segments, redirectPath, setRedirectPath, router]);


  // Show a loading indicator while the initial token is loading OR while a login/signup is in progress.
  if (isLoading || isAuthenticating) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.dark.background }}>
        <ActivityIndicator size="large" color={Colors.dark.primary} />
      </View>
    );
  }

  return (
        <Stack>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="join/[roomCode]" options={{ headerShown: false }} />
        </Stack>
  );
};

const RootLayout = () => {
    const [fontsLoaded, fontError] = useFonts({
        'IM-Fell': require('../assets/fonts/SpaceMono-Regular.ttf'),
        // 'IM-Fell-Italic': require('../assets/fonts/IMFellDoublePica-Italic.ttf'),
    });

    useEffect(() => {
        if (fontsLoaded || fontError) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded, fontError]);

    if (!fontsLoaded && !fontError) {
        return null;
    }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.container}>
            <AuthProvider>
                <SocketProvider>
                    <VoiceProvider>
                        <StatusBar barStyle="light-content" />
                        <InitialLayout />
                    </VoiceProvider>
                </SocketProvider>
            </AuthProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
});


export default RootLayout;
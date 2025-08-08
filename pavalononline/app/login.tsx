import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ScrollView, ImageBackground, TextInput, useWindowDimensions } from 'react-native';
import { useAuth } from '@/hooks/useAuth';
import Colors from '@/constants/Colors';
import StyledTextInput from '@/components/StyledTextInput';
import StyledButton from '@/components/StyledButton';
import { KeyRound, User } from 'lucide-react-native';
import { getBackgroundImage } from '@/constants/Backgrounds';
import { ServerStartupError } from '@/api/client';
import StyledCard from '@/components/StyledCard';

type FormMode = 'login' | 'register';

const LoginScreen = () => {
  const [mode, setMode] = useState<FormMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signIn, signUp } = useAuth();
  const backgroundSource = getBackgroundImage(null); // Use default background for login
  const { width, height } = useWindowDimensions();

  const passwordInputRef = useRef<TextInput>(null);

  const handleAuthAction = async () => {
    if (loading) return;
    if (!username || !password) {
      Alert.alert('Missing Fields', 'Username and password are required.');
      return;
    }
    setLoading(true);

    try {
      if (mode === 'login') {
        await signIn(username, password);
      } else {
        await signUp(username, password);
      }
      // Navigation is handled by the root layout effect
    } catch (err: any) {
      if (err instanceof ServerStartupError) {
          Alert.alert("Connecting to Server", err.message);
      } else {
          const message = err.response?.data?.message || 'An unexpected error occurred.';
          Alert.alert(mode === 'login' ? 'Login Failed' : 'Registration Failed', message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUsernameSubmit = () => {
    passwordInputRef.current?.focus();
  };

  // Create dynamic styles that adapt to screen size
  const dynamicTitleStyle = {
    fontSize: Math.min(width * 0.18, 72),
    marginBottom: Math.max(20, Math.min(height * 0.05, 50)),
  };

  return (
    <ImageBackground source={backgroundSource} style={styles.background} resizeMode="cover">
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            <Text style={[styles.mainTitle, dynamicTitleStyle]}>PAVALON</Text>

            <StyledCard style={styles.loginCard} contentContainerStyle={styles.loginCardContent}>
              <Text style={styles.loginTitleText}>
                {mode === 'login' ? 'Login' : 'Register'}
              </Text>

              <StyledTextInput
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
                icon={User}
                returnKeyType="next"
                onSubmitEditing={handleUsernameSubmit}
              />
              <StyledTextInput
                ref={passwordInputRef}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                icon={KeyRound}
                returnKeyType="go"
                onSubmitEditing={handleAuthAction}
              />

              <StyledButton
                title={mode === 'login' ? 'Log In' : 'Register'}
                onPress={handleAuthAction}
                loading={loading}
                style={styles.loginButton}
              />

              <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')} style={styles.toggleContainer}>
                <Text style={styles.toggleText}>
                  {mode === 'login' ? "Need an account? " : 'Already have an account? '}
                  <Text style={styles.toggleLink}>
                    {mode === 'login' ? 'Register' : 'Login'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </StyledCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  mainTitle: {
    fontFamily: 'IM-Fell',
    color: '#FFC700',
    textShadowColor: 'rgba(255, 199, 0, 0.75)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  loginCard: {
    width: '90%',
    maxWidth: 400,
  },
  loginCardContent: {
    padding: 24,
  },
  loginTitleText: {
    fontFamily: 'IM-Fell',
    fontSize: 32,
    color: Colors.dark.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginButton: {
    backgroundColor: '#B58A3F',
    marginTop: 10,
  },
  toggleContainer: {
    marginTop: 25,
    alignItems: 'center',
  },
  toggleText: {
    fontFamily: 'IM-Fell',
    color: Colors.dark.icon,
    fontSize: 14,
  },
  toggleLink: {
    fontFamily: 'IM-Fell',
    color: Colors.dark.text,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
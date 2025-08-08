
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Keyboard, TouchableWithoutFeedback, Alert, KeyboardAvoidingView, Platform, ScrollView, ImageBackground, useWindowDimensions } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import StyledButton from '@/components/StyledButton';
import Colors from '@/constants/Colors';
import StyledTextInput from '@/components/StyledTextInput';
import { getBackgroundImage } from '@/constants/Backgrounds';
import StyledCard from '@/components/StyledCard';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

const LobbyScreen = () => {
  const { socket, isConnected } = useSocket();
  const { user, signOut } = useAuth();
  const [roomCode, setRoomCode] = useState('');
  const backgroundSource = getBackgroundImage(user?.selectedBackground);
  const { width, height } = useWindowDimensions();
  const tabBarHeight = useBottomTabBarHeight();

  const handleCreateRoom = () => {
    if (socket && isConnected) {
      socket.emit('joinRoom', {});
    } else {
      Alert.alert('Not Connected', 'Please wait for the connection to establish and try again.');
    }
  };

  const handleJoinRoom = () => {
    const code = roomCode.trim().toUpperCase();
    if (code) {
      if (socket && isConnected) {
        socket.emit('joinRoom', { roomCode: code });
        setRoomCode('');
      } else {
        Alert.alert('Not Connected', 'Please wait for the connection to establish and try again.');
      }
    }
  };

  // Dynamic styles based on screen dimensions
  const dynamicTitleStyle = {
    fontSize: Math.min(width * 0.11, 48), // Scaled font size
  };

  const dynamicHeaderStyle = {
    paddingTop: Math.max(30, height * 0.06), // Responsive top padding
    paddingBottom: Math.max(20, height * 0.04), // Responsive bottom padding
  };

  const dynamicFooterStyle = {
    paddingTop: Math.max(30, height * 0.05), // Responsive top padding
  };


  return (
    <ImageBackground source={backgroundSource} style={styles.background}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={styles.safeArea}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <ScrollView contentContainerStyle={[styles.scrollContainer, { paddingBottom: tabBarHeight + 10 }]}>
              <View style={[styles.header, dynamicHeaderStyle]}>
                  <Text style={[styles.titleText, dynamicTitleStyle]}>PAVALON:</Text>
                  <Text style={[styles.titleText, dynamicTitleStyle]}>THE SHATTERED THRONE</Text>
              </View>

              <StyledCard contentContainerStyle={styles.mainContentContainer}>
                <StyledButton
                  title="Host New Game"
                  onPress={handleCreateRoom}
                  disabled={!isConnected}
                  style={styles.hostButton}
                  textStyle={styles.hostButtonText}
                />
                
                <View style={styles.orContainer}>
                    <View style={styles.orLine} />
                    <Text style={styles.orText}>OR</Text>
                    <View style={styles.orLine} />
                </View>

                <StyledTextInput
                    placeholder="ROOM CODE"
                    value={roomCode}
                    onChangeText={setRoomCode}
                    autoCapitalize="characters"
                    maxLength={6}
                    inputContainerStyle={styles.roomCodeInputContainer}
                    style={styles.roomCodeInput}
                    placeholderTextColor="#A0AEC0"
                />
                
                <StyledButton
                    title="Join Game"
                    onPress={handleJoinRoom}
                    disabled={!isConnected || !roomCode.trim()}
                    style={styles.joinButton}
                    textStyle={styles.joinButtonText}
                />
              </StyledCard>
              
              <View style={[styles.footer, dynamicFooterStyle]}>
                  <Text style={styles.loggedInText}>
                      Logged in as <Text style={styles.usernameText}>{user?.username}</Text>
                  </Text>
                  <StyledButton
                      title="Log Out"
                      onPress={signOut}
                      variant="danger"
                      style={styles.logoutButton}
                      textStyle={styles.logoutButtonText}
                  />
              </View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  header: {
    alignItems: 'center',
  },
  titleText: {
    fontFamily: 'IM-Fell',
    color: '#ECC94B',
    textShadowColor: 'rgba(236, 201, 75, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    textAlign: 'center',
    letterSpacing: 1,
  },
  mainContentContainer: {
    padding: 20,
  },
  hostButton: {
    backgroundColor: '#D1A127',
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: '#F2C94C'
  },
  hostButtonText: {
    color: '#FFFFFF',
    fontFamily: 'IM-Fell',
    fontSize: 20,
    fontWeight: 'bold',
  },
  orContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(128, 128, 128, 0.3)',
  },
  orText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginHorizontal: 15,
    fontFamily: 'IM-Fell',
    fontSize: 14,
  },
  roomCodeInputContainer: {
    backgroundColor: '#1C2A44',
    borderWidth: 1,
    borderColor: '#3A4B7A',
  },
  roomCodeInput: {
    fontFamily: 'IM-Fell',
    fontSize: 20,
    textAlign: 'center',
    letterSpacing: 4,
    color: '#FFFFFF'
  },
  joinButton: {
    backgroundColor: '#1C2A44',
    borderWidth: 1,
    borderColor: '#3A4B7A',
    paddingVertical: 18,
    marginTop: 15
  },
  joinButtonText: {
    fontFamily: 'IM-Fell',
    fontSize: 18,
    color: '#E2E8F0',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  loggedInText: {
    color: '#E2E8F0',
    fontFamily: 'IM-Fell',
    fontSize: 16,
  },
  usernameText: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  logoutButton: {
    backgroundColor: '#8B0000',
    width: 120,
    paddingVertical: 12,
  },
  logoutButtonText: {
    fontSize: 16,
  }
});

export default LobbyScreen;


import React, { forwardRef } from 'react';
import { TextInput, StyleSheet, TextInputProps, View, Text, ViewStyle, TextStyle } from 'react-native';
import Colors from '@/constants/Colors';
import { LucideIcon } from 'lucide-react-native';

interface StyledTextInputProps extends TextInputProps {
  icon?: LucideIcon;
  error?: string;
  containerStyle?: ViewStyle;
  inputContainerStyle?: ViewStyle;
}

const StyledTextInput = forwardRef<TextInput, StyledTextInputProps>(({ icon: Icon, error, style, containerStyle, inputContainerStyle, ...props }, ref) => {
  return (
    <View style={[styles.container, containerStyle]}>
        <View style={[styles.inputContainer, error ? styles.errorBorder : null, inputContainerStyle]}>
            {Icon && <Icon size={20} color={Colors.dark.icon} style={styles.icon} />}
            <TextInput
                ref={ref}
                style={[styles.input, style]}
                placeholderTextColor={Colors.dark.icon}
                autoCapitalize="none"
                {...props}
            />
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
});


const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C2A44', // Dark navy blue
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3A4B7A', // Lighter navy blue border
    height: 55,
  },
  icon: {
    marginLeft: 15,
  },
  input: {
    flex: 1,
    paddingHorizontal: 15,
    color: Colors.dark.text,
    fontSize: 16,
    height: '100%',
    fontFamily: 'IM-Fell',
  },
  errorBorder: {
      borderColor: Colors.dark.danger,
  },
  errorText: {
    color: Colors.dark.danger,
    marginTop: 5,
    marginLeft: 5,
    fontSize: 12,
    fontFamily: 'IM-Fell',
  }
});

export default StyledTextInput;

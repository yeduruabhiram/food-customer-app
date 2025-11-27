import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function CustomInput({ placeholder, value, onChangeText, secureTextEntry, style }) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      placeholderTextColor={COLORS.grey}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: SIZES.inputHeight,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: SIZES.inputRadius,
    paddingHorizontal: 20,
    fontSize: SIZES.text,
    backgroundColor: COLORS.white,
    marginBottom: SIZES.spacing,
  },
});

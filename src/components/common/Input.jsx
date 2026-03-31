import React, {useState} from 'react';
import {View, TextInput, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {COLORS, SPACING, BORDER_RADIUS, FONT_SIZES} from '@styles/theme';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  leftIcon,
  rightIcon,
  multiline,
  numberOfLines,
  editable = true,
  style,
  inputStyle,
  onBlur,
  maxLength,
}) => {
  const [focused, setFocused] = useState(false);
  const [showPass, setShowPass] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[
        styles.inputWrap,
        focused && styles.focused,
        error && styles.errorBorder,
        !editable && styles.disabled,
        multiline && styles.multiline,
      ]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secureTextEntry && !showPass}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          style={[styles.input, leftIcon && styles.inputWithLeft, multiline && styles.multilineInput, inputStyle]}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); onBlur?.(); }}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.rightIcon}>
            <Text style={styles.toggleText}>{showPass ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        )}
        {rightIcon && !secureTextEntry && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {marginBottom: SPACING.base},
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    letterSpacing: 0.3,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
  },
  focused: {borderColor: COLORS.primary},
  errorBorder: {borderColor: COLORS.error},
  disabled: {opacity: 0.6},
  multiline: {alignItems: 'flex-start', paddingVertical: SPACING.sm},
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZES.base,
    paddingVertical: SPACING.md,
    minHeight: 48,
  },
  inputWithLeft: {marginLeft: SPACING.sm},
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: SPACING.sm,
  },
  leftIcon: {marginRight: 4},
  rightIcon: {marginLeft: 4, paddingVertical: SPACING.sm},
  toggleText: {color: COLORS.primary, fontSize: FONT_SIZES.sm, fontWeight: '600'},
  error: {color: COLORS.error, fontSize: FONT_SIZES.xs, marginTop: SPACING.xs},
});

export default Input;

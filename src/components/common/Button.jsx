import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS} from '@styles/theme';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
}) => {
  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: {paddingVertical: SPACING.sm, paddingHorizontal: SPACING.base, fontSize: FONT_SIZES.sm},
    md: {paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg, fontSize: FONT_SIZES.base},
    lg: {paddingVertical: SPACING.base, paddingHorizontal: SPACING.xl, fontSize: FONT_SIZES.md},
  };

  const currentSize = sizeStyles[size];

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[fullWidth && styles.fullWidth, style]}>
        <LinearGradient
          colors={isDisabled ? [COLORS.textDisabled, COLORS.textDisabled] : [COLORS.primary, COLORS.primaryDark]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={[styles.btn, {paddingVertical: currentSize.paddingVertical, paddingHorizontal: currentSize.paddingHorizontal}]}>
          {loading ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <View style={styles.inner}>
              {icon && <View style={styles.iconWrap}>{icon}</View>}
              <Text style={[styles.text, {fontSize: currentSize.fontSize}, textStyle]}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'outline') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.7}
        style={[
          styles.outlineBtn,
          {paddingVertical: currentSize.paddingVertical, paddingHorizontal: currentSize.paddingHorizontal},
          isDisabled && styles.disabled,
          fullWidth && styles.fullWidth,
          style,
        ]}>
        {loading ? (
          <ActivityIndicator color={COLORS.primary} size="small" />
        ) : (
          <View style={styles.inner}>
            {icon && <View style={styles.iconWrap}>{icon}</View>}
            <Text style={[styles.outlineText, {fontSize: currentSize.fontSize}, textStyle]}>{title}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.6}
        style={[styles.ghostBtn, fullWidth && styles.fullWidth, style]}>
        {loading ? (
          <ActivityIndicator color={COLORS.primary} size="small" />
        ) : (
          <View style={styles.inner}>
            {icon && <View style={styles.iconWrap}>{icon}</View>}
            <Text style={[styles.ghostText, {fontSize: currentSize.fontSize}, textStyle]}>{title}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  // danger
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
      style={[
        styles.dangerBtn,
        {paddingVertical: currentSize.paddingVertical, paddingHorizontal: currentSize.paddingHorizontal},
        isDisabled && styles.disabled,
        fullWidth && styles.fullWidth,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <View style={styles.inner}>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          <Text style={[styles.text, {fontSize: currentSize.fontSize}, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fullWidth: {width: '100%'},
  btn: {
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  outlineBtn: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtn: {
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  dangerBtn: {
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {color: COLORS.white, fontWeight: '700', letterSpacing: 0.4},
  outlineText: {color: COLORS.primary, fontWeight: '700', letterSpacing: 0.4},
  ghostText: {color: COLORS.textSecondary, fontWeight: '600'},
  disabled: {opacity: 0.5},
  inner: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center'},
  iconWrap: {marginRight: SPACING.sm},
});

export default Button;

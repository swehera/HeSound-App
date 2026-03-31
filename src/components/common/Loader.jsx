import React from 'react';
import {View, ActivityIndicator, Text, StyleSheet} from 'react-native';
import {COLORS, FONT_SIZES, SPACING} from '@styles/theme';

export const Loader = ({size = 'large', color = COLORS.primary, text, fullScreen = false}) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreen}>
        <ActivityIndicator size={size} color={color} />
        {text && <Text style={styles.text}>{text}</Text>}
      </View>
    );
  }
  return (
    <View style={styles.inline}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
};

export const SkeletonCard = () => (
  <View style={styles.skeleton}>
    <View style={styles.skeletonImg} />
    <View style={styles.skeletonContent}>
      <View style={styles.skeletonLine} />
      <View style={[styles.skeletonLine, {width: '60%', marginTop: 8}]} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.sm,
  },
  skeleton: {
    flexDirection: 'row',
    padding: SPACING.base,
    marginBottom: SPACING.sm,
  },
  skeletonImg: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.backgroundElevated,
  },
  skeletonContent: {
    flex: 1,
    marginLeft: SPACING.md,
    justifyContent: 'center',
  },
  skeletonLine: {
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.backgroundElevated,
    width: '85%',
  },
});

export default Loader;

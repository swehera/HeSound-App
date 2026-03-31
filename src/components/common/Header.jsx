import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, StatusBar} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {COLORS, FONT_SIZES, SPACING} from '@styles/theme';

const Header = ({
  title,
  subtitle,
  showBack = false,
  rightComponent,
  onBackPress,
  transparent = false,
  titleCenter = true,
}) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBackPress) onBackPress();
    else navigation.goBack();
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={[styles.header, transparent && styles.transparent]}>
        <View style={styles.left}>
          {showBack && (
            <TouchableOpacity onPress={handleBack} style={styles.backBtn} hitSlop={{top:10,bottom:10,left:10,right:10}}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.center, !titleCenter && styles.centerLeft]}>
          {title ? (
            <>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
              {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
            </>
          ) : null}
        </View>

        <View style={styles.right}>
          {rightComponent || <View style={styles.placeholder} />}
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: 56,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  left: {width: 44, alignItems: 'flex-start'},
  center: {flex: 1, alignItems: 'center'},
  centerLeft: {alignItems: 'flex-start', paddingLeft: SPACING.sm},
  right: {width: 44, alignItems: 'flex-end'},
  backBtn: {padding: 4},
  backArrow: {color: COLORS.text, fontSize: 22, fontWeight: '300'},
  title: {color: COLORS.text, fontSize: FONT_SIZES.md, fontWeight: '700', letterSpacing: 0.2},
  subtitle: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 1},
  placeholder: {width: 44},
});

export default Header;

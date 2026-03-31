import {StyleSheet} from 'react-native';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from './theme';

const globalStyles = StyleSheet.create({
  flex1: {flex: 1},
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenPadding: {
    paddingHorizontal: SPACING.base,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textH1: {
    fontSize: FONT_SIZES['3xl'],
    fontWeight: '700',
    color: COLORS.text,
  },
  textH2: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.text,
  },
  textH3: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
  },
  textBody: {
    fontSize: FONT_SIZES.base,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  textCaption: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  mt4: {marginTop: SPACING.xs},
  mt8: {marginTop: SPACING.sm},
  mt12: {marginTop: SPACING.md},
  mt16: {marginTop: SPACING.base},
  mt24: {marginTop: SPACING.xl},
  mb8: {marginBottom: SPACING.sm},
  mb16: {marginBottom: SPACING.base},
  mb24: {marginBottom: SPACING.xl},
});

export default globalStyles;

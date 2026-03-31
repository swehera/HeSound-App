import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import useAuth from '@hooks/useAuth';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {isValidEmail, isValidPassword} from '@utils/helpers';

const ROLES = [
  {id: 'user', label: '🎧  Listener', desc: 'Follow creators & enjoy audio'},
  {id: 'creator', label: '🎙️  Creator', desc: 'Upload & share your audio content'},
];

const RegisterScreen = ({navigation}) => {
  const {register, loading, error, clearError} = useAuth();
  const [form, setForm] = useState({name: '', email: '', password: '', role: 'user'});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (error) {
      Toast.show({type: 'error', text1: 'Registration Failed', text2: error});
      clearError();
    }
  }, [error]);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!isValidEmail(form.email)) e.email = 'Enter a valid email';
    if (!isValidPassword(form.password)) e.password = 'Min 8 chars, uppercase, lowercase & number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    await register({name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role});
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <LinearGradient colors={[COLORS.backgroundSecondary, COLORS.background]} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <View style={styles.logoSection}>
            <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>🎵</Text>
            </LinearGradient>
            <Text style={styles.appName}>HeSound</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.heading}>Create Account</Text>
            <Text style={styles.sub}>Join the community</Text>

            {/* Role Selector */}
            <Text style={styles.roleLabel}>I want to join as...</Text>
            <View style={styles.roleRow}>
              {ROLES.map(r => (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.roleCard, form.role === r.id && styles.roleCardActive]}
                  onPress={() => setForm(p => ({...p, role: r.id}))}>
                  <Text style={styles.roleEmoji}>{r.label.split(' ')[0]}</Text>
                  <Text style={[styles.roleCardLabel, form.role === r.id && styles.roleCardLabelActive]}>
                    {r.label.split('  ')[1]}
                  </Text>
                  <Text style={styles.roleCardDesc}>{r.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Full Name"
              value={form.name}
              onChangeText={v => setForm(p => ({...p, name: v}))}
              placeholder="Your full name"
              autoCapitalize="words"
              error={errors.name}
            />
            <Input
              label="Email"
              value={form.email}
              onChangeText={v => setForm(p => ({...p, email: v}))}
              placeholder="you@example.com"
              keyboardType="email-address"
              error={errors.email}
            />
            <Input
              label="Password"
              value={form.password}
              onChangeText={v => setForm(p => ({...p, password: v}))}
              placeholder="Min 8 chars, A-Z, a-z, 0-9"
              secureTextEntry
              error={errors.password}
            />

            <Button title="Create Account" onPress={handleRegister} loading={loading} style={styles.btn} />

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
              <Text style={styles.loginText}>
                Already have an account?{' '}
                <Text style={styles.loginHighlight}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  container: {flex: 1},
  scroll: {flexGrow: 1, paddingHorizontal: SPACING.xl, paddingTop: 50, paddingBottom: 40},
  logoSection: {alignItems: 'center', marginBottom: SPACING.xl},
  logoCircle: {width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm},
  logoEmoji: {fontSize: 28},
  appName: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '800'},
  form: {backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS['2xl'], padding: SPACING.xl, borderWidth: 1, borderColor: COLORS.border},
  heading: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '700', marginBottom: 4},
  sub: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginBottom: SPACING.lg},
  roleLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '600', marginBottom: SPACING.sm},
  roleRow: {flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.base},
  roleCard: {
    flex: 1, backgroundColor: COLORS.backgroundElevated,
    borderRadius: BORDER_RADIUS.lg, padding: SPACING.md,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
  },
  roleCardActive: {borderColor: COLORS.primary, backgroundColor: COLORS.primary + '18'},
  roleEmoji: {fontSize: 22, marginBottom: 4},
  roleCardLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '700'},
  roleCardLabelActive: {color: COLORS.primary},
  roleCardDesc: {color: COLORS.textMuted, fontSize: 10, textAlign: 'center', marginTop: 3},
  btn: {marginTop: SPACING.sm},
  loginLink: {alignItems: 'center', marginTop: SPACING.lg},
  loginText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm},
  loginHighlight: {color: COLORS.primary, fontWeight: '700'},
});

export default RegisterScreen;

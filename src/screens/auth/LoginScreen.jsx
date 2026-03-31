import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import useAuth from '@hooks/useAuth';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import {isValidEmail} from '@utils/helpers';

const LoginScreen = ({navigation}) => {
  const {login, loading, error, clearError, isAuthenticated} = useAuth();
  const [form, setForm] = useState({email: '', password: ''});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (error) {
      Toast.show({type: 'error', text1: 'Login Failed', text2: error});
      clearError();
    }
  }, [error]);

  const validate = () => {
    const e = {};
    if (!isValidEmail(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    await login({email: form.email.trim(), password: form.password});
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <LinearGradient colors={[COLORS.backgroundSecondary, COLORS.background]} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.logoSection}>
            <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>🎵</Text>
            </LinearGradient>
            <Text style={styles.appName}>HeSound</Text>
            <Text style={styles.tagline}>Discover. Listen. Follow.</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.heading}>Welcome Back</Text>
            <Text style={styles.sub}>Sign in to continue</Text>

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
              placeholder="Enter your password"
              secureTextEntry
              error={errors.password}
            />

            <Button title="Sign In" onPress={handleLogin} loading={loading} style={styles.loginBtn} />

            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
              <Text style={styles.registerText}>
                Don't have an account?{' '}
                <Text style={styles.registerHighlight}>Create one</Text>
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
  scroll: {flexGrow: 1, paddingHorizontal: SPACING.xl, paddingTop: 60, paddingBottom: 40},
  logoSection: {alignItems: 'center', marginBottom: SPACING['3xl']},
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.base,
  },
  logoEmoji: {fontSize: 36},
  appName: {color: COLORS.text, fontSize: FONT_SIZES['4xl'], fontWeight: '800', letterSpacing: 1},
  tagline: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginTop: 4},
  form: {backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS['2xl'], padding: SPACING.xl, borderWidth: 1, borderColor: COLORS.border},
  heading: {color: COLORS.text, fontSize: FONT_SIZES['2xl'], fontWeight: '700', marginBottom: 4},
  sub: {color: COLORS.textMuted, fontSize: FONT_SIZES.sm, marginBottom: SPACING.xl},
  loginBtn: {marginTop: SPACING.sm},
  registerLink: {alignItems: 'center', marginTop: SPACING.lg},
  registerText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm},
  registerHighlight: {color: COLORS.primary, fontWeight: '700'},
});

export default LoginScreen;

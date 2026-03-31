import React from 'react';
import {View, StyleSheet} from 'react-native';
import Slider from '@react-native-community/slider';
import {COLORS} from '@styles/theme';

const ProgressBar = ({value = 0, maximumValue = 1, onValueChange, onSlidingComplete, minimumTrackTintColor, height = 4}) => {
  return (
    <View style={styles.container}>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={maximumValue || 1}
        value={value}
        onValueChange={onValueChange}
        onSlidingComplete={onSlidingComplete}
        minimumTrackTintColor={minimumTrackTintColor || COLORS.primary}
        maximumTrackTintColor={COLORS.waveformBg}
        thumbTintColor={COLORS.primary}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {width: '100%'},
  slider: {width: '100%', height: 36},
});

export default ProgressBar;

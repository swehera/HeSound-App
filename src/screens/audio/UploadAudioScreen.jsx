import React, {useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import DocumentPicker from 'react-native-document-picker';
import {launchImageLibrary} from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import Header from '@components/common/Header';
import Button from '@components/common/Button';
import Input from '@components/common/Input';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '@styles/theme';
import audioService from '@services/audioService';
import {GENRES} from '@utils/constants';
import {bytesToMB} from '@utils/helpers';

const UploadAudioScreen = ({navigation}) => {
  const [form, setForm] = useState({title: '', description: '', genre: '', tags: '', isPublished: true});
  const [audioFile, setAudioFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState({});
  const [showGenres, setShowGenres] = useState(false);

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.audio],
        copyTo: 'cachesDirectory',
      });
      const file = result[0];
      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > 100) {
        Toast.show({type: 'error', text1: 'File too large', text2: 'Max audio size is 100MB'});
        return;
      }
      setAudioFile(file);
    } catch (e) {
      if (!DocumentPicker.isCancel(e)) Toast.show({type: 'error', text1: 'Failed to pick audio'});
    }
  };

  const pickImage = async () => {
    const result = await launchImageLibrary({mediaType: 'photo', quality: 0.8, maxWidth: 1024, maxHeight: 1024});
    if (result.assets?.[0]) setImageFile(result.assets[0]);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!audioFile) e.audio = 'Please select an audio file';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpload = async () => {
    if (!validate()) return;
    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      if (form.description) fd.append('description', form.description.trim());
      if (form.genre) fd.append('genre', form.genre);
      if (form.tags) fd.append('tags', form.tags.trim());
      fd.append('isPublished', form.isPublished ? 'true' : 'false');

      fd.append('audio', {
        uri: audioFile.fileCopyUri || audioFile.uri,
        type: audioFile.type || 'audio/mpeg',
        name: audioFile.name,
      });

      if (imageFile) {
        fd.append('image', {
          uri: imageFile.uri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.fileName || 'poster.jpg',
        });
      }

      await audioService.uploadAudio(fd, setProgress);
      Toast.show({type: 'success', text1: '🎉 Audio uploaded!', text2: 'Your track is now live.'});
      navigation.goBack();
    } catch (e) {
      const msg = e?.response?.data?.message || 'Upload failed. Check your connection.';
      Toast.show({type: 'error', text1: 'Upload Failed', text2: msg});
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Header title="Upload Audio" showBack />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Audio File Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Audio File *</Text>
          <TouchableOpacity style={[styles.filePicker, errors.audio && styles.filePickerError]} onPress={pickAudio}>
            {audioFile ? (
              <View style={styles.fileInfo}>
                <Text style={styles.fileIcon}>🎵</Text>
                <View>
                  <Text style={styles.fileName} numberOfLines={1}>{audioFile.name}</Text>
                  <Text style={styles.fileSize}>{bytesToMB(audioFile.size)} MB</Text>
                </View>
                <TouchableOpacity onPress={() => setAudioFile(null)} style={styles.removeFile}>
                  <Text style={styles.removeIcon}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.pickPrompt}>
                <Text style={styles.pickIcon}>📁</Text>
                <Text style={styles.pickText}>Tap to select audio</Text>
                <Text style={styles.pickSub}>MP3, WAV, OGG, FLAC, AAC (max 100MB)</Text>
              </View>
            )}
          </TouchableOpacity>
          {errors.audio && <Text style={styles.errorText}>{errors.audio}</Text>}
        </View>

        {/* Poster Image Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Poster Image (optional)</Text>
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {imageFile ? (
              <View style={styles.imagePreviewWrap}>
                <Image source={{uri: imageFile.uri}} style={styles.imagePreview} />
                <TouchableOpacity onPress={() => setImageFile(null)} style={styles.removeImageBtn}>
                  <Text style={styles.removeIcon}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imagePickPrompt}>
                <Text style={styles.pickIcon}>🖼️</Text>
                <Text style={styles.pickText}>Add Cover Art</Text>
                <Text style={styles.pickSub}>JPG, PNG, WEBP (max 5MB)</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Metadata */}
        <View style={styles.section}>
          <Input
            label="Title *"
            value={form.title}
            onChangeText={v => setForm(p => ({...p, title: v}))}
            placeholder="Name your track..."
            error={errors.title}
            maxLength={200}
          />
          <Input
            label="Description"
            value={form.description}
            onChangeText={v => setForm(p => ({...p, description: v}))}
            placeholder="Tell listeners what this is about..."
            multiline
            numberOfLines={4}
            maxLength={2000}
          />

          {/* Genre Selector */}
          <View style={styles.mb16}>
            <Text style={styles.fieldLabel}>Genre</Text>
            <TouchableOpacity style={styles.genreSelector} onPress={() => setShowGenres(!showGenres)}>
              <Text style={form.genre ? styles.genreSelected : styles.genrePlaceholder}>
                {form.genre || 'Select genre...'}
              </Text>
              <Text style={styles.chevron}>{showGenres ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showGenres && (
              <View style={styles.genreList}>
                {GENRES.map(g => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genreItem, form.genre === g && styles.genreItemActive]}
                    onPress={() => { setForm(p => ({...p, genre: g})); setShowGenres(false); }}>
                    <Text style={[styles.genreItemText, form.genre === g && styles.genreItemTextActive]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <Input
            label="Tags"
            value={form.tags}
            onChangeText={v => setForm(p => ({...p, tags: v}))}
            placeholder="chill, ambient, lofi (comma separated)"
          />

          {/* Publish toggle */}
          <TouchableOpacity
            style={styles.publishRow}
            onPress={() => setForm(p => ({...p, isPublished: !p.isPublished}))}>
            <View>
              <Text style={styles.publishLabel}>Publish immediately</Text>
              <Text style={styles.publishSub}>Listeners can discover this audio right away</Text>
            </View>
            <View style={[styles.toggle, form.isPublished && styles.toggleOn]}>
              <View style={[styles.toggleThumb, form.isPublished && styles.toggleThumbOn]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Upload progress */}
        {uploading && (
          <View style={styles.progressSection}>
            <Text style={styles.progressLabel}>Uploading... {progress}%</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, {width: `${progress}%`}]} />
            </View>
          </View>
        )}

        <Button title={uploading ? `Uploading ${progress}%...` : 'Upload Audio'} onPress={handleUpload} loading={uploading} style={styles.uploadBtn} />
        <View style={{height: 60}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: COLORS.background},
  scroll: {padding: SPACING.base},
  section: {marginBottom: SPACING.lg},
  sectionLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '700', marginBottom: SPACING.sm},
  filePicker: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl,
    backgroundColor: COLORS.backgroundCard, alignItems: 'center',
  },
  filePickerError: {borderColor: COLORS.error},
  fileInfo: {flexDirection: 'row', alignItems: 'center', gap: SPACING.md, width: '100%'},
  fileIcon: {fontSize: 28},
  fileName: {color: COLORS.text, fontSize: FONT_SIZES.sm, fontWeight: '600', flex: 1},
  fileSize: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs},
  removeFile: {padding: SPACING.sm},
  removeIcon: {color: COLORS.error, fontSize: 16},
  pickPrompt: {alignItems: 'center'},
  pickIcon: {fontSize: 36, marginBottom: SPACING.sm},
  pickText: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '600'},
  pickSub: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 4},
  imagePicker: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg, height: 150,
    backgroundColor: COLORS.backgroundCard, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  imagePreviewWrap: {width: '100%', height: '100%'},
  imagePreview: {width: '100%', height: '100%', resizeMode: 'cover'},
  removeImageBtn: {position: 'absolute', top: 8, right: 8, backgroundColor: COLORS.error, borderRadius: 12, padding: 4},
  imagePickPrompt: {alignItems: 'center'},
  fieldLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, fontWeight: '600', marginBottom: SPACING.xs},
  mb16: {marginBottom: SPACING.base},
  genreSelector: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.backgroundElevated, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md,
  },
  genreSelected: {color: COLORS.text, fontSize: FONT_SIZES.base},
  genrePlaceholder: {color: COLORS.textMuted, fontSize: FONT_SIZES.base},
  chevron: {color: COLORS.textMuted},
  genreList: {
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: COLORS.border, marginTop: 4, maxHeight: 200, overflow: 'scroll',
  },
  genreItem: {paddingHorizontal: SPACING.base, paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border},
  genreItemActive: {backgroundColor: COLORS.primary + '22'},
  genreItemText: {color: COLORS.textSecondary, fontSize: FONT_SIZES.base},
  genreItemTextActive: {color: COLORS.primary, fontWeight: '700'},
  errorText: {color: COLORS.error, fontSize: FONT_SIZES.xs, marginTop: 4},
  publishRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundCard, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base, borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.sm,
  },
  publishLabel: {color: COLORS.text, fontSize: FONT_SIZES.base, fontWeight: '600'},
  publishSub: {color: COLORS.textMuted, fontSize: FONT_SIZES.xs, marginTop: 2},
  toggle: {
    width: 48, height: 28, borderRadius: 14, backgroundColor: COLORS.border,
    padding: 2, justifyContent: 'center',
  },
  toggleOn: {backgroundColor: COLORS.primary},
  toggleThumb: {width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.white},
  toggleThumbOn: {alignSelf: 'flex-end'},
  progressSection: {marginBottom: SPACING.base},
  progressLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZES.sm, marginBottom: SPACING.sm},
  progressTrack: {height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden'},
  progressFill: {height: '100%', backgroundColor: COLORS.primary, borderRadius: 3},
  uploadBtn: {marginTop: SPACING.sm},
});

export default UploadAudioScreen;

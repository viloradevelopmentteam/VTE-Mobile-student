import { useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Modal,
  Pressable, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Check, Search, X } from 'lucide-react-native';
import { useDebounce } from '../hooks/useReferral';
import { CourseOption, useCourseOptions } from '../api/Referral.api';

const BRAND = '#bb1f2d';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (course: CourseOption) => void;
  selectedId?: number;
};

export function CoursePicker({ visible, onClose, onSelect, selectedId }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const search = useDebounce(text.replace(/\s/g, '').toLowerCase());
  const { data, isLoading, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useCourseOptions(search, visible);
  const courses = data?.pages.flatMap((p) => p.Course).filter((c) => c.isActive) ?? [];

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
        {/* tap outside to close */}
        <Pressable onPress={onClose} className="absolute inset-0 bg-black/50" />

        <View className="bg-white rounded-t-3xl px-5 pt-3" style={{ height: '75%', paddingBottom: insets.bottom }}>
          <View className="self-center w-10 h-1.5 rounded-full bg-slate-200 mb-4" />

          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-slate-900">Select course</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close"
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center">
              <X size={18} color="#475569" />
            </Pressable>
          </View>

          <View className="flex-row items-center bg-slate-100 rounded-2xl px-4 mb-2">
            <Search size={18} color="#94A3B8" />
            <TextInput value={text} onChangeText={setText} placeholder="Search course"
              placeholderTextColor="#94A3B8" className="flex-1 ml-3 py-3.5 text-base text-slate-900" />
          </View>

          <FlatList
            data={courses}
            keyExtractor={(c) => String(c.id)}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onEndReachedThreshold={0.4}
            onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
            ListEmptyComponent={
              isLoading ? (
                <ActivityIndicator color={BRAND} className="mt-10" />
              ) : (
                <Pressable onPress={() => isError && refetch()} className="items-center mt-10">
                  <Text className="text-slate-500">
                    {isError ? 'Could not load courses. Tap to retry.' : 'No courses found'}
                  </Text>
                </Pressable>
              )
            }
            ListFooterComponent={
              isFetchingNextPage ? <ActivityIndicator color={BRAND} className="my-4" /> : undefined
            }
            renderItem={({ item }) => {
              const selected = item.id === selectedId;
              return (
                <Pressable
                  onPress={() => onSelect(item)}
                  className="flex-row items-center py-3 px-3 mt-2 rounded-2xl border active:opacity-70"
                  style={{
                    borderColor: selected ? BRAND : '#E2E8F0',
                    backgroundColor: selected ? `${BRAND}0D` : '#FFFFFF',
                  }}
                >
                  <View className="w-10 h-10 rounded-xl items-center justify-center"
                    style={{ backgroundColor: `${BRAND}14` }}>
                    <BookOpen size={18} color={BRAND} />
                  </View>
                  <Text className="flex-1 mx-3 text-base font-medium text-slate-900">{item.courseName}</Text>
                  {selected && <Check size={20} color={BRAND} />}
                </Pressable>
              );
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
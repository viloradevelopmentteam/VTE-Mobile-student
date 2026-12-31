import { useState } from 'react';
import {
  ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  RefreshControl, ScrollView, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, Gift, X } from 'lucide-react-native';
import { BRAND, Section } from '@/components/Profile/ProfileUI';
import { useMeQuery } from '@/providers/api/me.api';
import { CourseOption, useAddReferral, useMyReferrals } from '../api/Referral.api';
import { CoursePicker } from './CoursePicker';
import { SuccessModal } from '@/utils/Modal/SuccessModal';


const INPUT = 'border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900';

export default function ReferralScreen() {
  const insets = useSafeAreaInsets();
  const { data: me } = useMeQuery(true);
  const referrals = useMyReferrals();
  const add = useAddReferral();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState<CourseOption | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [success, setSuccess] = useState<{ name: string; code?: string } | null>(null);

  const user: any = me;
  const studentCode: string | undefined = user?.courses?.[0]?.studentCode ?? user?.studentCode;

  // course is optional
  const canSubmit =
    !!studentCode && fullName.trim().length > 0 && /^[6-9]\d{9}$/.test(phone) && !add.isPending;

  const submit = () => {
    if (!canSubmit) return;
    Keyboard.dismiss();
    const name = fullName.trim();

    add.mutate(
      { studentCode: studentCode!, fullName: name, phoneNumber: phone, courseId: course?.id ?? null },
      {
        onSuccess: (res) => {
          setSuccess({ name, code: res?.[0]?.referralCode });
          setFullName('');
          setPhone('');
          setCourse(null);
        },
      },
    );
  };

  const edit = (set: (v: string) => void) => (value: string) => {
    if (add.isError) add.reset();
    set(value);
  };

  const list = referrals.data ?? [];

  return (
    <View className="flex-1 bg-slate-50">
     

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={referrals.isRefetching}
              onRefresh={() => {
                referrals.refetch();
              }}
              tintColor={BRAND}
            />
          }
       contentContainerStyle={{ paddingBottom: 28 }}
        >
          <View className="flex-row items-center px-6 pt-6">
            <View className="w-14 h-14 rounded-2xl items-center justify-center" style={{ backgroundColor: BRAND }}>
              <Gift size={26} color="#FFFFFF" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-xl font-bold text-slate-900">Invite a friend to learn</Text>
              <Text className="text-sm text-slate-500 mt-1">Share their details and our team will call them.</Text>
            </View>
          </View>

          <Section title="Friend’s details">
            <View className="py-5 gap-3">
              <TextInput value={fullName} onChangeText={edit(setFullName)} placeholder="Full name"
                placeholderTextColor="#94A3B8" className={INPUT} />
              <TextInput value={phone} onChangeText={edit((v) => setPhone(v.replace(/\D/g, '')))}
                placeholder="Mobile number" placeholderTextColor="#94A3B8"
                keyboardType="number-pad" maxLength={10} className={INPUT} />

              <Pressable onPress={() => setPickerOpen(true)} className={`${INPUT} flex-row items-center justify-between`}>
                <Text className={`flex-1 text-base ${course ? 'text-slate-900' : 'text-slate-400'}`}>
                  {course?.courseName ?? 'Select course (optional)'}
                </Text>
                {course ? (
                  <Pressable onPress={() => setCourse(null)} hitSlop={10} accessibilityLabel="Remove course">
                    <X size={18} color="#475569" />
                  </Pressable>
                ) : (
                  <ChevronDown size={18} color="#475569" />
                )}
              </Pressable>

              {add.isError && (
                <Text className="text-sm text-rose-600">
                  {(add.error as any)?.response?.data?.message ?? 'Could not send referral. Try again.'}
                </Text>
              )}

              <Pressable onPress={submit} disabled={!canSubmit}
                className="py-4 rounded-xl items-center active:opacity-90"
                style={{ backgroundColor: canSubmit ? BRAND : '#E2E8F0' }}>
                {add.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className={`text-base font-semibold ${canSubmit ? 'text-white' : 'text-slate-400'}`}>
                    Send referral
                  </Text>
                )}
              </Pressable>
            </View>
          </Section>

          <Section title="Your referrals">
            {referrals.isLoading ? (
              <ActivityIndicator color={BRAND} className="py-6" />
            ) : referrals.isError ? (
              <Text className="py-5 text-center text-slate-500">Could not load. Pull down to retry.</Text>
            ) : list.length === 0 ? (
              <Text className="py-5 text-center text-slate-500">No referrals yet. Add your first friend above.</Text>
            ) : (
              list.map((r, i) => (
                <View key={r.id} className={`py-4 ${i < list.length - 1 ? 'border-b border-slate-200' : ''}`}>
                  <View className="flex-row items-center justify-between">
                    <Text className="flex-1 text-base font-semibold text-slate-900">{r.fullName}</Text>
                    <Text className="text-xs font-semibold" style={{ color: BRAND }}>{r.referralCode}</Text>
                  </View>
                  <Text className="text-sm text-slate-500 mt-0.5">{r.phoneNumber}</Text>
                  {!!r.courseName && <Text className="text-sm text-slate-500">{r.courseName}</Text>}
                </View>
              ))
            )}
          </Section>
        </ScrollView>
      </KeyboardAvoidingView>

      <CoursePicker
        visible={pickerOpen}
        selectedId={course?.id}
        onClose={() => setPickerOpen(false)}
        onSelect={(c) => {
          setCourse(c);
          setPickerOpen(false);
        }}
      />

      <SuccessModal
        visible={!!success}
        message={`You referred ${success?.name}. Our team will call them.`}
        code={success?.code}
        codeLabel="Referral code"
        onClose={() => setSuccess(null)}
      />
    </View>
  );
}
// app/profile/StudentDetails.tsx
import { View, Text, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/Header/AppHeader";
import { BRAND, Section } from "@/components/Profile/ProfileUI";
import { useMeQuery } from "@/providers/api/me.api";

export default function StudentDetails() {
  const insets = useSafeAreaInsets();
  const { data: me, isLoading, refetch } = useMeQuery(true);
  const courses: any[] = me?.userType === "STUDENT" ? me.courses ?? [] : [];
  const sameUser = new Set(courses.map((c) => c?.userName).filter(Boolean)).size <= 1;

  return (
    <View className="flex-1 bg-slate-50">
      <AppHeader title="Student details" showBack />

      {isLoading ? (
        <ActivityIndicator size="large" color={BRAND} style={{ marginTop: 48 }} />
      ) : courses.length === 0 ? (
        <Pressable onPress={() => refetch()} className="items-center mt-12 px-6">
          <Text className="text-slate-500">No details found. Tap to retry.</Text>
        </Pressable>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
          {courses.map((s, i) => (
            <Section key={s.admissionId ?? s.admissionNumber ?? i} title={s.courseName || "Enrolled course"}>
              <Rows
                items={[
                  ["Student", `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim()],
                  ["Admission no.", s.admissionNumber],
                  ["Username", sameUser ? null : s.userName],
                  ["Email", sameUser ? null : s.email],
                  ["Branch", s.branchName],
                  ["Gender", s.gender],
                  ["Date of birth", s.dateOfBirth],
                  ["Date of admission", s.dateOfAdmission],
                  ["City", s.city],
                  ["State", s.state],
                  ["Address", s.address1],
                  ["Parent / guardian", s.parentOrGuardianName],
                  ["Guardian phone", s.parentOrGuardianNumber],
                ]}
              />
            </Section>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function Rows({ items }: { items: [string, string | number | null | undefined][] }) {
  const filled = items.filter(([, value]) => value);

  return (
    <>
      {filled.map(([label, value], i) => (
        <View
          key={label}
          className={`flex-row justify-between py-4 ${i === filled.length - 1 ? "" : "border-b border-slate-200"}`}
        >
          <Text className="text-sm text-slate-500">{label}</Text>
          <Text className="flex-1 ml-4 text-right text-sm font-semibold text-slate-900">{String(value)}</Text>
        </View>
      ))}
    </>
  );
}
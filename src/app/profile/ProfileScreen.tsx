// app/profile/ProfileScreen.tsx
import { View, Text, Pressable, Alert, ActivityIndicator, ScrollView, RefreshControl, Image } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import { Gift, GraduationCap, LogOut, MessageSquareWarning, User } from "lucide-react-native";

import { AppHeader } from "@/components/Header/AppHeader";
import { logoutRequest } from "@/components/LoginScreen/auth.api";
import { useAuthStore } from "@/components/LoginScreen/store/useAuthStore";
import { BRAND, MenuRow, QuickCard, Section, type MenuItem } from "@/components/Profile/ProfileUI";
import { API_URL } from "@/constants/ENV";
import { useMeQuery } from "@/providers/api/me.api";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [loggingOut, setLoggingOut] = useState(false);
  const { data: me, isLoading, isFetching, isError, refetch } = useMeQuery(true);

  if (isLoading || isError || !me) {
    return (
      <View className="flex-1 bg-slate-50">
        <AppHeader title="Profile" showBack />
        <View className="flex-1 items-center justify-center px-6">
          {isLoading ? (
            <ActivityIndicator size="large" color={BRAND} />
          ) : (
            <>
              <Text className="text-slate-800 font-bold text-lg">Unable to load profile</Text>
              <Pressable onPress={() => refetch()} className="mt-5 px-6 py-3 rounded-xl" style={{ backgroundColor: BRAND }}>
                <Text className="text-white font-semibold">Try again</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    );
  }

  const isStudent = me.userType === "STUDENT";
  const first: any = isStudent ? me.courses?.[0] : null;
  const name = `${first?.firstName ?? ""} ${first?.lastName ?? ""}`.trim() || first?.userName || "My account";

  // Add future features here: one object per item.
  const details: MenuItem = {
    label: "Student details",
    icon: GraduationCap,
    onPress: () => router.push("/profile/StudentDetails"),
  };

  const referral: MenuItem = {
    label: "Refer a friend",
    icon: Gift,
    onPress: () => router.navigate("/student/referral"),
  };
  const complaint: MenuItem = {
    label: "Raise a complaint",
    icon: MessageSquareWarning,
    onPress: () => router.push("/student/complaint"),
  };

const quickCards: MenuItem[] = [
  ...(isStudent ? [{ ...details, label: "My details" }, { ...referral, label: "Refer" }] : []),
  { ...complaint, label: "Complaint" },
];
const infoRows: MenuItem[] = isStudent ? [details, referral] : [];

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            setLoggingOut(true);
            await logoutRequest();
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-slate-50">
      <AppHeader title="Profile" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={BRAND} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
      >
        <View className="flex-row items-center px-5 pt-6">
          {user?.photoName ? (
            <Image source={{ uri: `${API_URL}uploads/profile/${user.photoName}` }} className="w-20 h-20 rounded-full" />
          ) : (
            <View className="w-20 h-20 rounded-full items-center justify-center" style={{ backgroundColor: BRAND }}>
              <User size={38} color="#FFFFFF" />
            </View>
          )}
          <View className="flex-1 ml-5">
            <Text className="text-2xl font-bold text-slate-900" numberOfLines={1}>{name}</Text>
            <Text className="text-base text-slate-500 mt-1">{me.phoneNumber || "—"}</Text>
          </View>
        </View>

        <View className="flex-row gap-3 px-4 mt-6">
          {quickCards.map((item) => (
            <QuickCard key={item.label} {...item} />
          ))}
        </View>

        {infoRows.length > 0 && (
          <Section title="Your information">
            {infoRows.map((item, i) => (
              <MenuRow key={item.label} {...item} last={i === infoRows.length - 1} />
            ))}
          </Section>
        )}

        <Section title="Help">
          <MenuRow {...complaint} last />
        </Section>

        <Pressable
          onPress={handleLogout}
          disabled={loggingOut}
          className="mx-4 mt-7 py-4 rounded-2xl bg-white border border-slate-200 flex-row items-center justify-center gap-2"
        >
          {loggingOut ? (
            <ActivityIndicator color={BRAND} />
          ) : (
            <>
              <LogOut size={18} color={BRAND} />
              <Text className="font-semibold text-base" style={{ color: BRAND }}>Log out</Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
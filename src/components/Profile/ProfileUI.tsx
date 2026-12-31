// components/Profile/ProfileUI.tsx
import { View, Text, Pressable } from "react-native";
import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react-native";

export const BRAND = "#bb1f2d";

export type MenuItem = { label: string; icon: LucideIcon; onPress: () => void };

export function QuickCard({ label, icon: Icon, onPress }: MenuItem) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center bg-white border border-slate-200 rounded-2xl py-5 px-2 active:bg-slate-100"
    >
      <Icon size={28} color="#111827" strokeWidth={1.75}/>
      <Text className="text-sm font-semibold text-slate-900 text-center mt-3">{label}</Text>
    </Pressable>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="mx-4 mt-7">
      <Text className="text-lg font-bold text-slate-900 mb-3 ml-2">{title}</Text>
      <View className="bg-white border border-slate-200 rounded-3xl px-5">{children}</View>
    </View>
  );
}

export function MenuRow({ label, icon: Icon, onPress, last }: MenuItem & { last?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center py-5 active:opacity-60 ${last ? "" : "border-b border-slate-200"}`}
    >
      <Icon size={22} color="#111827" strokeWidth={1.75} />
      <Text className="flex-1 ml-4 text-base font-medium text-slate-900">{label}</Text>
      <ChevronRight size={20} color="#475569" />
    </Pressable>
  );
}
import { Modal, Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { BRAND } from '@/components/Profile/ProfileUI';

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  code?: string;
  codeLabel?: string;
  buttonText?: string;
};

export function SuccessModal({
  visible, onClose, message, code,
  title = 'Congratulations!',
  codeLabel = 'Code',
  buttonText = 'Done',
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 items-center justify-center px-8">
        <View className="w-full bg-white rounded-3xl p-6 items-center">
          <View className="w-20 h-20 rounded-full bg-emerald-500 items-center justify-center">
            <Check size={40} color="#FFFFFF" strokeWidth={3} />
          </View>

          <Text className="text-xl font-bold text-slate-900 mt-4">{title}</Text>
          <Text className="text-center text-slate-500 mt-2">{message}</Text>

          {!!code && (
            <View className="bg-slate-100 rounded-xl px-5 py-3 mt-4 items-center">
              <Text className="text-xs text-slate-500">{codeLabel}</Text>
              <Text selectable className="text-lg font-bold text-slate-900 mt-0.5">{code}</Text>
            </View>
          )}

          <Pressable onPress={onClose} className="w-full py-4 rounded-xl items-center mt-5 active:opacity-90"
            style={{ backgroundColor: BRAND }}>
            <Text className="text-base font-semibold text-white">{buttonText}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
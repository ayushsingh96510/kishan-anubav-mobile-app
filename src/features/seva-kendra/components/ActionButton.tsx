import { Colors } from '@/constants/theme';
import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

interface Props {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'outline' | 'soft';
  disabled?: boolean;
  flex?: boolean;
}

/** Icon + text button, min 48pt touch target (accessibility requirement from the product doc). */
export default function ActionButton({ icon: Icon, label, onPress, variant = 'outline', disabled, flex = true }: Props) {
  const [pressed, setPressed] = useState(false);
  const c = Colors.light;
  const filled = variant === 'filled';
  const soft = variant === 'soft';
  const fg = disabled ? c.textMuted : filled ? c.onPrimary : c.primary;
  const bg = disabled ? c.surfaceContainer : filled ? c.primary : soft ? c.primaryMuted : 'transparent';
  const borderColor = disabled ? c.borderLight : filled ? c.primary : c.border;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`min-h-[48px] flex-row items-center justify-center gap-2 rounded-full border px-4 ${flex ? 'flex-1' : ''}`}
      style={{ backgroundColor: bg, borderColor, opacity: pressed ? 0.85 : 1 }}
    >
      <Icon size={18} color={fg} />
      <Text className="text-[15px] font-semibold" style={{ color: fg }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

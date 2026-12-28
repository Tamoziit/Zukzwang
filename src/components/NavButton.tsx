import { NavButtonProps } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";

const NavButton = ({
    icon,
    onPress,
    disabled,
    highlight = false,
    accessibilityLabel,
}: NavButtonProps) => {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            className={`h-10 w-10 items-center justify-center border-2 ${highlight
                ? "border-chrome-400 bg-chrome-400"
                : "border-border bg-surface-elevated active:bg-paper"
                }`}
            style={disabled ? { opacity: 0.35 } : undefined}
        >
            <Ionicons
                name={icon}
                size={18}
                color={highlight ? "#151510" : "#f5f0e8"}
            />
        </Pressable>
    );
}

export default NavButton;
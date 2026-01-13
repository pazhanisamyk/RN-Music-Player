import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Easing,
} from 'react-native';
import { Theme } from '../styles/Theme';
import Icon from 'react-native-vector-icons/MaterialIcons';

const MaterialIcon = Icon as any;

type Option = {
  label: string;
  icon: string;
  onPress: () => void;
  destructive?: boolean;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: Option[];
};

export default function ActionSheet({
  visible,
  onClose,
  title,
  options,
}: Props) {
  const translateY = useRef(new Animated.Value(300)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 120,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 300,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none">
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.overlay, { opacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.sheet,
                { transform: [{ translateY }] },
              ]}
            >
              <View style={styles.indicator} />

              {title && <Text style={styles.title}>{title}</Text>}

              <View style={styles.optionsContainer}>
                {options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.option}
                    activeOpacity={0.8}
                    onPress={() => {
                      option.onPress();
                      onClose();
                    }}
                  >
                    <View style={styles.iconContainer}>
                      <MaterialIcon
                        name={option.icon}
                        size={24}
                        color={
                          option.destructive
                            ? Theme.colors.error
                            : Theme.colors.text
                        }
                      />
                    </View>

                    <Text
                      style={[
                        styles.label,
                        option.destructive && {
                          color: Theme.colors.error,
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: Theme.colors.surface,
        borderTopLeftRadius: Theme.borderRadius.xxl,
        borderTopRightRadius: Theme.borderRadius.xxl,
        padding: Theme.spacing.xl,
        paddingBottom: Theme.spacing.xl,
        borderWidth: Theme.spacing.xs,
        borderColor: 'rgba(255,255,255,0.05)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.2,
        shadowRadius: Theme.spacing.xl,
        elevation: Theme.spacing.xl,
    },
    indicator: {
        width: Theme.spacing.xl,
        height: Theme.spacing.xs,
        backgroundColor: Theme.colors.border,
        borderRadius: Theme.borderRadius.sm,
        alignSelf: 'center',
        marginBottom: Theme.spacing.xl,
        opacity: 0.5,
    },
    title: {
        fontSize: Theme.fontSizes.xs,
        color: Theme.colors.textMuted,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: Theme.spacing.xs,
        textAlign: 'center',
        marginBottom: Theme.spacing.xl,
    },
    optionsContainer: {
        gap: Theme.spacing.md,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Theme.spacing.sm,
        marginVertical: Theme.spacing.xs,
        backgroundColor: Theme.colors.surfaceLight,
        borderRadius: Theme.borderRadius.xl,
        borderWidth: Theme.spacing.xs,
        borderColor: 'rgba(255,255,255,0.03)',
    },
    iconContainer: {
        width: Theme.spacing.xl,
        height: Theme.spacing.xl,
        borderRadius: Theme.borderRadius.xl,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Theme.spacing.lg,
    },
    label: {
        fontSize: Theme.fontSizes.md,
        color: Theme.colors.text,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
});

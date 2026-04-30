import 'package:flutter/material.dart';

class CustomButton extends StatelessWidget {
  final String text;
  final void Function()? onPressed;
  final bool isLoading;
  final bool isDisabled;
  final Color? backgroundColor;
  final Color? foregroundColor;
  final double? height;
  final double? width;
  final BorderRadius? borderRadius;
  final EdgeInsetsGeometry? padding;
  final TextStyle? textStyle;
  final Widget? icon;
  final bool isOutlined;
  final bool isTextButton;

  const CustomButton({
    Key? key,
    required this.text,
    required this.onPressed,
    this.isLoading = false,
    this.isDisabled = false,
    this.backgroundColor,
    this.foregroundColor,
    this.height,
    this.width,
    this.borderRadius,
    this.padding,
    this.textStyle,
    this.icon,
    this.isOutlined = false,
    this.isTextButton = false,
  }) : super(key: key);

  factory CustomButton.primary({
    required String text,
    required void Function()? onPressed,
    bool isLoading = false,
    bool isDisabled = false,
    double? height,
    double? width,
    Widget? icon,
  }) {
    return CustomButton(
      text: text,
      onPressed: onPressed,
      isLoading: isLoading,
      isDisabled: isDisabled,
      height: height,
      width: width,
      icon: icon,
    );
  }

  factory CustomButton.outlined({
    required String text,
    required void Function()? onPressed,
    bool isLoading = false,
    bool isDisabled = false,
    double? height,
    double? width,
    Widget? icon,
  }) {
    return CustomButton(
      text: text,
      onPressed: onPressed,
      isLoading: isLoading,
      isDisabled: isDisabled,
      height: height,
      width: width,
      icon: icon,
      isOutlined: true,
    );
  }

  factory CustomButton.text({
    required String text,
    required void Function()? onPressed,
    bool isLoading = false,
    bool isDisabled = false,
    double? height,
    double? width,
    Widget? icon,
  }) {
    return CustomButton(
      text: text,
      onPressed: onPressed,
      isLoading: isLoading,
      isDisabled: isDisabled,
      height: height,
      width: width,
      icon: icon,
      isTextButton: true,
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveBackgroundColor = backgroundColor ??
        (isOutlined ? Colors.transparent : theme.primaryColor);
    final effectiveForegroundColor =
        foregroundColor ?? (isOutlined ? theme.primaryColor : Colors.white);
    final effectiveBorderRadius = borderRadius ?? BorderRadius.circular(12);
    final effectivePadding =
        padding ?? const EdgeInsets.symmetric(horizontal: 24, vertical: 12);

    Widget buttonChild = _buildButtonContent(effectiveForegroundColor);

    if (isTextButton) {
      return TextButton(
        onPressed: isDisabled || isLoading ? null : onPressed,
        style: TextButton.styleFrom(
          backgroundColor: effectiveBackgroundColor,
          foregroundColor: effectiveForegroundColor,
          padding: effectivePadding,
          shape: RoundedRectangleBorder(
            borderRadius: effectiveBorderRadius,
            side: isOutlined
                ? BorderSide(color: effectiveForegroundColor)
                : BorderSide.none,
          ),
          minimumSize: Size(width ?? 0, height ?? 48),
        ),
        child: buttonChild,
      );
    }

    if (isOutlined) {
      return OutlinedButton(
        onPressed: isDisabled || isLoading ? null : onPressed,
        style: OutlinedButton.styleFrom(
          backgroundColor: effectiveBackgroundColor,
          foregroundColor: effectiveForegroundColor,
          padding: effectivePadding,
          shape: RoundedRectangleBorder(
            borderRadius: effectiveBorderRadius,
          ),
          side: BorderSide(color: effectiveForegroundColor),
          minimumSize: Size(width ?? 0, height ?? 48),
        ),
        child: buttonChild,
      );
    }

    return ElevatedButton(
      onPressed: isDisabled || isLoading ? null : onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: effectiveBackgroundColor,
        foregroundColor: effectiveForegroundColor,
        padding: effectivePadding,
        shape: RoundedRectangleBorder(
          borderRadius: effectiveBorderRadius,
        ),
        minimumSize: Size(width ?? 0, height ?? 48),
      ),
      child: buttonChild,
    );
  }

  Widget _buildButtonContent(Color textColor) {
    if (isLoading) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            width: 16,
            height: 16,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor: AlwaysStoppedAnimation<Color>(textColor),
            ),
          ),
          const SizedBox(width: 8),
          Text(
            'Chargement...',
            style: (textStyle ?? const TextStyle(fontSize: 16)).copyWith(
              color: textColor,
            ),
          ),
        ],
      );
    }

    if (icon != null) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          icon!,
          const SizedBox(width: 8),
          Text(
            text,
            style: (textStyle ?? const TextStyle(fontSize: 16)).copyWith(
              color: textColor,
            ),
          ),
        ],
      );
    }

    return Text(
      text,
      style: (textStyle ?? const TextStyle(fontSize: 16)).copyWith(
        color: textColor,
      ),
    );
  }
}

class CustomIconButton extends StatelessWidget {
  final IconData icon;
  final void Function()? onPressed;
  final bool isLoading;
  final bool isDisabled;
  final Color? backgroundColor;
  final Color? foregroundColor;
  final double size;
  final double? iconSize;
  final String? tooltip;

  const CustomIconButton({
    Key? key,
    required this.icon,
    required this.onPressed,
    this.isLoading = false,
    this.isDisabled = false,
    this.backgroundColor,
    this.foregroundColor,
    this.size = 48,
    this.iconSize,
    this.tooltip,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveBackgroundColor = backgroundColor ?? theme.primaryColor;
    final effectiveForegroundColor = foregroundColor ?? Colors.white;
    final effectiveIconSize = iconSize ?? size * 0.5;

    Widget buttonChild = isLoading
        ? SizedBox(
            width: effectiveIconSize,
            height: effectiveIconSize,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor:
                  AlwaysStoppedAnimation<Color>(effectiveForegroundColor),
            ),
          )
        : Icon(
            icon,
            size: effectiveIconSize,
            color: effectiveForegroundColor,
          );

    IconButton button = IconButton(
      onPressed: isDisabled || isLoading ? null : onPressed,
      icon: buttonChild,
      style: IconButton.styleFrom(
        backgroundColor: effectiveBackgroundColor,
        foregroundColor: effectiveForegroundColor,
        minimumSize: Size(size, size),
        maximumSize: Size(size, size),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
    );

    if (tooltip != null) {
      return Tooltip(
        message: tooltip!,
        child: button,
      );
    }

    return button;
  }
}

class CustomFloatingActionButton extends StatelessWidget {
  final IconData icon;
  final void Function()? onPressed;
  final bool isLoading;
  final bool isDisabled;
  final String? tooltip;
  final Color? backgroundColor;
  final Color? foregroundColor;

  const CustomFloatingActionButton({
    Key? key,
    required this.icon,
    required this.onPressed,
    this.isLoading = false,
    this.isDisabled = false,
    this.tooltip,
    this.backgroundColor,
    this.foregroundColor,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveBackgroundColor = backgroundColor ?? theme.primaryColor;
    final effectiveForegroundColor = foregroundColor ?? Colors.white;

    Widget buttonChild = isLoading
        ? SizedBox(
            width: 24,
            height: 24,
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor:
                  AlwaysStoppedAnimation<Color>(effectiveForegroundColor),
            ),
          )
        : Icon(
            icon,
            color: effectiveForegroundColor,
          );

    FloatingActionButton fab = FloatingActionButton(
      onPressed: isDisabled || isLoading ? null : onPressed,
      backgroundColor: effectiveBackgroundColor,
      foregroundColor: effectiveForegroundColor,
      child: buttonChild,
    );

    if (tooltip != null) {
      return Tooltip(
        message: tooltip!,
        child: fab,
      );
    }

    return fab;
  }
}

class CustomChip extends StatelessWidget {
  final String label;
  final void Function()? onPressed;
  final bool isSelected;
  final Color? backgroundColor;
  final Color? selectedColor;
  final Color? textColor;
  final Widget? avatar;
  final bool isDeletable;
  final VoidCallback? onDeleted;

  const CustomChip({
    Key? key,
    required this.label,
    this.onPressed,
    this.isSelected = false,
    this.backgroundColor,
    this.selectedColor,
    this.textColor,
    this.avatar,
    this.isDeletable = false,
    this.onDeleted,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final effectiveBackgroundColor = isSelected
        ? selectedColor ?? theme.primaryColor.withOpacity(0.1)
        : backgroundColor ?? Colors.grey.shade200;
    final effectiveTextColor = isSelected
        ? selectedColor ?? theme.primaryColor
        : textColor ?? Colors.grey.shade700;

    Widget chip = RawChip(
      label: Text(
        label,
        style: TextStyle(
          color: effectiveTextColor,
          fontSize: 14,
        ),
      ),
      avatar: avatar,
      backgroundColor: effectiveBackgroundColor,
      selectedColor: effectiveBackgroundColor,
      pressElevation: 2,
      side: isSelected
          ? BorderSide(color: selectedColor ?? theme.primaryColor)
          : BorderSide(color: Colors.grey.shade300),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
      ),
    );

    if (onPressed != null) {
      chip = GestureDetector(
        onTap: onPressed,
        child: chip,
      );
    }

    if (isDeletable && onDeleted != null) {
      chip = InputChip(
        label: Text(
          label,
          style: TextStyle(
            color: effectiveTextColor,
            fontSize: 14,
          ),
        ),
        avatar: avatar,
        backgroundColor: effectiveBackgroundColor,
        selectedColor: effectiveBackgroundColor,
        deleteIconColor: effectiveTextColor,
        onDeleted: onDeleted,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      );
    }

    return chip;
  }
}

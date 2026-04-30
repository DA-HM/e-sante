import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

class IconWidget extends StatelessWidget {
  final IconData? iconData;
  final IconData? faIcon;
  final double? size;
  final Color? color;
  final String? semanticLabel;

  const IconWidget({
    Key? key,
    this.iconData,
    this.faIcon,
    this.size,
    this.color,
    this.semanticLabel,
  }) : super(key: key);

  factory IconWidget.fa(
    IconData faIcon, {
    double? size,
    Color? color,
    String? semanticLabel,
  }) {
    return IconWidget(
      faIcon: faIcon,
      size: size,
      color: color,
      semanticLabel: semanticLabel,
    );
  }

  factory IconWidget.material(
    IconData iconData, {
    double? size,
    Color? color,
    String? semanticLabel,
  }) {
    return IconWidget(
      iconData: iconData,
      size: size,
      color: color,
      semanticLabel: semanticLabel,
    );
  }

  @override
  Widget build(BuildContext context) {
    if (faIcon != null) {
      return FaIcon(
        faIcon,
        size: size,
        color: color,
        semanticLabel: semanticLabel,
      );
    }

    if (iconData != null) {
      return Icon(
        iconData,
        size: size,
        color: color,
        semanticLabel: semanticLabel,
      );
    }

    return const SizedBox.shrink();
  }
}

// Extension methods for easier usage
extension IconExtension on IconData {
  IconWidget toFaIcon({double? size, Color? color}) {
    return IconWidget.fa(
      this,
      size: size,
      color: color,
    );
  }
}

extension MaterialIconExtension on IconData {
  IconWidget toMaterialIcon({double? size, Color? color}) {
    return IconWidget.material(
      this,
      size: size,
      color: color,
    );
  }
}

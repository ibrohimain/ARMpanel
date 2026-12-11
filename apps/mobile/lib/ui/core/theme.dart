import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

ThemeData armTheme() {
  final text = GoogleFonts.outfitTextTheme();
  return ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: const Color(0xFF1B3F34),
    ).copyWith(
      primary: const Color(0xFF1B3F34),
      secondary: const Color(0xFF8D6418),
      surface: const Color(0xFFFFFAF2),
    ),
    scaffoldBackgroundColor: const Color(0xFFF3ECDF),
    textTheme: text.copyWith(
      headlineLarge: GoogleFonts.fraunces(fontSize: 34, fontWeight: FontWeight.w600, height: 1.1),
      headlineMedium: GoogleFonts.fraunces(fontSize: 26, fontWeight: FontWeight.w600, height: 1.15),
      titleLarge: GoogleFonts.fraunces(fontSize: 22, fontWeight: FontWeight.w600),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: const Color(0xFF8D6418),
        foregroundColor: const Color(0xFFFFFAF2),
        minimumSize: const Size.fromHeight(48),
      ),
    ),
    chipTheme: ChipThemeData(
      selectedColor: const Color(0xFF1B3F34),
      secondarySelectedColor: const Color(0xFF1B3F34),
      labelStyle: text.labelLarge,
      secondaryLabelStyle: text.labelLarge?.copyWith(color: const Color(0xFFF6F1E6)),
    ),
  );
}

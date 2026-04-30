FROM ghcr.io/cirruslabs/flutter:3.22.0

WORKDIR /app

# Copie des fichiers de dépendances d'abord (pour le cache)
COPY pubspec.yaml pubspec.lock ./
RUN flutter pub get

# Copie du code source
COPY . .

# Build APK release
RUN flutter build apk --release

# Le APK sera dans /app/build/app/outputs/flutter-apk/app-release.apk
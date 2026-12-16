import React, { useCallback, useMemo, useRef } from "react";
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View, Animated } from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme, withAlpha } from "../theme";

const { width } = Dimensions.get("window");
const japi = require("../assets/japi.png");

const getRoleKey = (title) => {
  const normalizedTitle = String(title || "").trim();
  const map = {
    "Chief Justice": "chief_justice",
  };
  return map[normalizedTitle];
};

const JudgeCard = React.memo(({ item, onPortfolio, t, colors, styles }) => {
  const hasAvatar = Boolean(item?.avatar && item.avatar.trim());
  const [imageFailed, setImageFailed] = React.useState(false);
  const showAvatar = hasAvatar && !imageFailed;
  const [imageLoading, setImageLoading] = React.useState(showAvatar);
  React.useEffect(() => {
    setImageFailed(false);
    setImageLoading(hasAvatar);
  }, [hasAvatar, item?.avatar]);
  const fadeAnim = useRef(new Animated.Value(0.3)).current;
  const roleKey = getRoleKey(item?.title);
  const roleText = roleKey ? t(`common.${roleKey}`) : item?.title;

  React.useEffect(() => {
    if (showAvatar && imageLoading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 0.8,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      fadeAnim.stopAnimation();
    }
  }, [showAvatar, imageLoading, fadeAnim]);

  return (
    <TouchableOpacity style={styles.judgeCard} onPress={onPortfolio} activeOpacity={0.9}>
      <View style={styles.cardDecorWrap} pointerEvents="none">
        <Image source={japi} style={styles.cardDecorImage} resizeMode="contain" />
      </View>
      <View style={styles.imageContainer}>
        {showAvatar ? (
          <>
            <Image
              source={{ uri: item.avatar }}
              style={styles.judgeImage}
              progressiveRenderingEnabled


              onLoadStart={() => setImageLoading(true)}
              onError={() => { setImageFailed(true); setImageLoading(false); }}
              onLoadEnd={() => setImageLoading(false)}
            />
            {imageLoading && (
              <Animated.View style={[StyleSheet.absoluteFill, styles.skeletonLoader, { opacity: fadeAnim }]} />
            )}
          </>
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="person" size={44} color={colors.textSecondary} />
          </View>
        )}
      </View>
      <View style={styles.judgeInfo}>
        <Text style={styles.judgeName}>{item.name?.replace(", Chief Justice", "")}</Text>
        {roleText ? <Text style={styles.judgeRole}>{roleText}</Text> : null}
        <View style={styles.portfolioButton}>
          <Ionicons name="briefcase" size={15} color={colors.accent} />
          <Text style={styles.portfolioLabel}>{t("home.portfolio")}</Text>
          <Ionicons name="arrow-forward" size={15} color={colors.accent} />
        </View>
      </View>
    </TouchableOpacity>
  );
});

export const JudgesSection = ({ judges, selectedIndex, onSelect, onPortfolio }) => {
  const { colors, radius, spacing, fonts } = useAppTheme();
  const { t } = useTranslation();
  const cardWidth = useMemo(() => width - spacing.lg * 2, [spacing.lg]);
  const styles = useMemo(
    () => createStyles(colors, radius, spacing, fonts, cardWidth),
    [cardWidth, colors, radius, spacing, fonts]
  );
  const listRef = useRef(null);
  const horizontalPadding = useMemo(() => spacing.lg, []);
  const renderItem = useCallback(
    ({ item }) => <JudgeCard item={item} onPortfolio={onPortfolio} t={t} colors={colors} styles={styles} />,
    [colors, onPortfolio, styles, t]
  );
  const total = judges?.length || 0;
  const si = typeof selectedIndex === "number" ? selectedIndex : 0;
  const trackW = Math.min(Math.round(width * 0.45), 160);
  const fillW = Math.max(22, Math.round(trackW / Math.max(total, 1)));
  const leftMax = trackW - fillW;
  const sliderTranslate = useRef(new Animated.Value(0)).current;

  const animateSliderToIndex = useCallback((idx) => {
    const clamped = Math.max(0, Math.min(idx, Math.max(total - 1, 0)));
    const to = leftMax * (Math.max(total - 1, 1) === 0 ? 0 : clamped / Math.max(total - 1, 1));
    Animated.timing(sliderTranslate, { toValue: to, duration: 160, useNativeDriver: true }).start();
  }, [leftMax, sliderTranslate, total]);

  React.useEffect(() => {
    animateSliderToIndex(si);
  }, [si, animateSliderToIndex]);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("home.judges_title")}</Text>
        <View style={styles.headerLine} />
        <Text style={styles.sectionSub}>{t("home.judges_subtitle")}</Text>
      </View>

      <Animated.FlatList
        data={judges}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id || item.name}
        renderItem={renderItem}
        pagingEnabled
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={cardWidth + spacing.lg}
        initialNumToRender={2}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews
        ItemSeparatorComponent={() => <View style={{ width: spacing.lg }} />}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / (cardWidth + spacing.lg));
          onSelect(idx);
          animateSliderToIndex(idx);
        }}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        getItemLayout={(_, index) => ({
          length: cardWidth + spacing.lg,
          offset: (cardWidth + spacing.lg) * index,
          index,
        })}
        ref={listRef}
      />
      <View style={styles.sliderWrap}>
        <View style={[styles.sliderTrack, { width: trackW }]}>
          <Animated.View style={[styles.sliderFill, { width: fillW, transform: [{ translateX: sliderTranslate }] }]} />
        </View>
      </View>
    </View>
  );
};

const createStyles = (colors, radius, spacing, fonts, cardWidth) =>
  StyleSheet.create({
    section: {
      paddingTop: spacing.xl,
      paddingBottom: spacing.lg,
      gap: spacing.xs,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    headerLine: {
      flex: 1,
      height: 1,
      backgroundColor: withAlpha(colors.accent, 0.55),
    },
    sectionTitle: { color: colors.textPrimary, fontSize: 18, fontFamily: fonts.heading },
    sectionSub: { color: colors.textSecondary, fontSize: 12, fontFamily: fonts.body },
    listContent: { paddingTop: spacing.sm },
    judgeCard: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      padding: spacing.md + 2,
      flexDirection: "row",
      gap: spacing.md,
      position: "relative",
      borderWidth: 1,
      borderColor: colors.borderSoft,
      shadowColor: colors.primaryDark,
      shadowOpacity: 0.2,
      shadowOffset: { width: 0, height: 8 },
      shadowRadius: 14,
      elevation: 6,
      width: cardWidth,
    },
    imageContainer: {
      width: 112,
      height: 146,
      borderRadius: radius.lg,
      backgroundColor: colors.cardAlt,
      overflow: "hidden",
    },
    judgeImage: { width: "100%", height: "100%", resizeMode: "cover" },
    avatarFallback: { flex: 1, justifyContent: "center", alignItems: "center" },
    skeletonLoader: {
      backgroundColor: colors.border,
    },
    cardDecorWrap: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: radius.xl,
      overflow: "hidden",
    },
    cardDecorImage: {
      position: "absolute",
      right: -55,
      bottom: -65,
      width: 170,
      height: 170,
      opacity: 0.16,
    },
    judgeInfo: { flex: 1 },
    judgeName: { color: colors.textPrimary, fontSize: 17, lineHeight: 22, fontFamily: fonts.heading },
    judgeRole: { color: colors.textSecondary, marginTop: 4, fontSize: 12, fontFamily: fonts.body },
    portfolioButton: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 12,
      backgroundColor: colors.cardAlt,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      alignSelf: "flex-start",
      gap: 6,
      borderWidth: 1,
      borderColor: withAlpha(colors.accent, 0.5),
    },
    portfolioLabel: { color: colors.accent, fontFamily: fonts.heading, fontSize: 15 },
    sliderWrap: { paddingTop: spacing.sm, alignItems: "center" },
    sliderTrack: { height: 6, borderRadius: 999, backgroundColor: colors.border, opacity: 0.8, position: "relative" },
    sliderFill: { position: "absolute", height: 6, borderRadius: 999, backgroundColor: colors.accent },
  });

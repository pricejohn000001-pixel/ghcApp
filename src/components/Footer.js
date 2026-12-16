import React from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme, withAlpha } from "../theme";
import { useTranslation } from "react-i18next";

const SOCIAL_LINKS = {
  telegram: {
    appUrl: "tg://resolve?domain=GHCInfoChannel",
    webUrl: "https://t.me/GHCInfoChannel",
  },
  whatsapp: {
    appUrl: "whatsapp://channel/0029VbBoYt84dTnDJq9Qsp0J",
    webUrl: "https://www.whatsapp.com/channel/0029VbBoYt84dTnDJq9Qsp0J",
  },
  youtube: {
    appUrl: "youtube://www.youtube.com/@ecourtsgauhatihighcourt4597",
    webUrl: "https://youtube.com/@ecourtsgauhatihighcourt4597",
  },
};

const openSocialLink = async ({ appUrl, webUrl }) => {
  try {
    if (appUrl) {
      const supported = await Linking.canOpenURL(appUrl);
      if (supported) {
        await Linking.openURL(appUrl);
        return;
      }
    }
  } catch (error) {
    // Fall back to the universal web URL when the app scheme is unavailable.
  }

  await Linking.openURL(webUrl);
};

export const Footer = ({ onAbout, onContact }) => {
  const { colors, radius, spacing, fonts } = useAppTheme();
  const { t } = useTranslation();
  const styles = React.useMemo(() => createStyles(colors, radius, spacing, fonts), [colors, radius, spacing, fonts]);

  return (
    <View style={styles.footer}>
      <LinearGradient
        colors={["transparent", withAlpha(colors.accent, 0.45), "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.horizontalDivider}
      />
      <View style={styles.linksRow}>
        <TouchableOpacity style={styles.linkButton} activeOpacity={0.85} onPress={onAbout}>
          <Ionicons name="information-circle-outline" size={19} color={colors.accent} />
          <Text style={styles.footerLink}>{t("footer.about")}</Text>
        </TouchableOpacity>
        <View style={styles.verticalDivider} />
        <TouchableOpacity style={styles.linkButton} activeOpacity={0.85} onPress={onContact}>
          <Ionicons name="mail-outline" size={19} color={colors.accent} />
          <Text style={styles.footerLink}>{t("footer.contact")}</Text>
        </TouchableOpacity>
      </View>
      <LinearGradient
        colors={["transparent", withAlpha(colors.accent, 0.45), "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.horizontalDivider}
      />
      <View style={styles.metaContainer}>
        <Text style={styles.footerMeta}>
          {t("footer.meta_pre")}
          <Text
            style={styles.linkText}
            onPress={() => Linking.openURL("https://ecourtsghc.assam.gov.in/")}
          >
            {t("footer.meta_link")}
          </Text>
          {t("footer.meta_post")}
        </Text>
        <Text style={styles.footerCopyright}>{t("footer.copyright")}</Text>
      </View>
      <View style={styles.socialRow}>
        <TouchableOpacity style={styles.socialButton} activeOpacity={0.85} onPress={() => openSocialLink(SOCIAL_LINKS.telegram)}>
          <Ionicons name="paper-plane" size={16} color={colors.accent} />
          <Text style={styles.socialText}>{t("footer.telegram")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton} activeOpacity={0.85} onPress={() => openSocialLink(SOCIAL_LINKS.whatsapp)}>
          <Ionicons name="logo-whatsapp" size={16} color={colors.accent} />
          <Text style={styles.socialText}>{t("footer.whatsapp")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton} activeOpacity={0.85} onPress={() => openSocialLink(SOCIAL_LINKS.youtube)}>
          <Ionicons name="logo-youtube" size={16} color={colors.accent} />
          <Text style={styles.socialText}>{t("footer.youtube")}</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity style={styles.socialButton} activeOpacity={0.85} onPress={() => Linking.openURL("https://www.facebook.com/GuwahatiHighCourt/")}> 
          <Ionicons name="logo-facebook" size={16} color={colors.accent} />
          <Text style={styles.socialText}>Facebook</Text>
        </TouchableOpacity> */}
      </View>
    </View>
  );
};

const createStyles = (colors, radius, spacing, fonts) =>
  StyleSheet.create({
    footer: {
      padding: spacing.lg,
      alignItems: "center",
      gap: spacing.xs,
      backgroundColor: colors.footer,
    },
    horizontalDivider: { width: "100%", height: 1 },
    linksRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.lg,
      paddingVertical: spacing.md,
      flexWrap: "wrap",
    },
    linkButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs + 2,
    },
    verticalDivider: {
      width: 1,
      height: 18,
      backgroundColor: withAlpha(colors.accent, 0.55),
    },
    footerLink: { color: colors.textPrimary, fontFamily: fonts.heading, fontSize: 15 },
    metaContainer: { alignItems: "center", marginTop: 8, paddingHorizontal: spacing.md },
    footerMeta: { color: colors.textMuted, textAlign: "center", fontSize: 11, lineHeight: 16 },
    linkText: { color: colors.accent, textDecorationLine: "underline" },
    footerCopyright: { color: colors.textMuted, textAlign: "center", fontSize: 11, marginTop: 4, opacity: 0.8 },
    socialRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm, flexWrap: "wrap", justifyContent: "center" },
    socialButton: {
      flexDirection: "row",
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      alignItems: "center",
    },
    socialText: { color: colors.textMuted, fontWeight: "700" },
  });

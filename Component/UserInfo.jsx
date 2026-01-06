import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, ScrollView } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/FontAwesome6';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';

export default function UserInfo({ route }) {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const { responseData } = route.params;
    const navigation = useNavigation();
    const updatePhone = useSelector(state => state.phone.value);
    const updateEmail = useSelector(state => state.email.value);
    const updateEmailPreference = useSelector(state => state.emailPreference.value);
    const emailPreferenceText = updateEmailPreference ? updateEmailPreference : responseData.emailPreference;
    const upodateSmsPreference = useSelector(state => state.smsPreference.value);
    const smsPreferenceText = upodateSmsPreference ? upodateSmsPreference : responseData.smsPreference;

    const personalInfo = [
        {
            fieldName: 'User Name',
            value: responseData.username,
            icon: 'user',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Email',
            value: updateEmail > 0 ? updateEmail : responseData.emailId,
            edit: true,
            icon: 'envelope',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Phone Number',
            value: updatePhone > 0 ? updatePhone : responseData.phoneNumber,
            edit: true,
            icon: 'phone',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Flat No.',
            value: responseData.flatNo,
            icon: 'house',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
    ];

    const preferences = [
        {
            fieldName: 'Email Preference',
            value: emailPreferenceText === 'Y' ? 'Enabled' : 'Disabled',
            edit: true,
            enabled: emailPreferenceText === 'Y',
            icon: 'bell',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'SMS Preference',
            value: smsPreferenceText ? 'Enabled' : 'Disabled',
            edit: true,
            enabled: smsPreferenceText,
            icon: 'message',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
    ];

    const meterInfo = [
        {
            fieldName: 'Meter Id',
            value: responseData.meterId,
            icon: 'gauge-high',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Load Grid',
            value: responseData.loadGrid,
            icon: 'bolt',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Load DG',
            value: responseData.loadDg,
            icon: 'plug',
            iconBg: theme.cardBackground,
            iconColor: '#6B7280',
        },
    ];

    const handleEdit = value => {
        if (value === 'Email') {
            navigation.navigate('Change Email ID', { responseData: responseData });
        } else if (value === 'Email Preference') {
            navigation.navigate('Edit Email Preference', { responseData: responseData });
        } else if (value === 'Phone Number') {
            navigation.navigate('Change Phone Number', { responseData: responseData });
        } else if (value === 'SMS Preference') {
            navigation.navigate('Edit SMS Preference', { responseData: responseData });
        }
    };

    const renderInfoItem = ({ item }) => (

        <View style={styles.infoRow}>
            <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
                <Icon name={item.icon} size={20} color={item.iconColor} solid />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.labelText}>{item.fieldName}</Text>
                <Text style={styles.valueText} numberOfLines={1}>{item.value}</Text>
            </View>
            {item.edit && (
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => handleEdit(item.fieldName)}
                    activeOpacity={0.8}>
                    <LinearGradient
                        colors={['#FF8C42', '#F47A26']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.editBtnGradient}>
                        <Icon name="pen" size={12} color="#FFF" solid />
                    </LinearGradient>
                </TouchableOpacity>
            )}
        </View>
    );

    const renderPreferenceItem = ({ item }) => (
        <View style={styles.infoRow}>
            <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
                <Icon name={item.icon} size={20} color={item.iconColor} solid />
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.labelText}>{item.fieldName}</Text>
                <View style={styles.statusBadgeContainer}>
                    <View style={[
                        styles.statusBadge,
                        {
                            backgroundColor: item.enabled ? '#ECFDF5' : '#FEF2F2',
                            borderWidth: 1,
                            borderColor: item.enabled ? '#A7F3D0' : '#FECACA'
                        }
                    ]}>
                        <View style={[
                            styles.statusDot,
                            { backgroundColor: item.enabled ? '#10B981' : '#EF4444' }
                        ]} />
                        <Text style={[
                            styles.statusText,
                            { color: item.enabled ? '#047857' : '#DC2626' }
                        ]}>
                            {item.value}
                        </Text>
                    </View>
                </View>
            </View>
            {item.edit && (
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => handleEdit(item.fieldName)}
                    activeOpacity={0.8}>
                    <LinearGradient
                        colors={['#FF8C42', '#F47A26']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.editBtnGradient}>
                        <Icon name="pen" size={12} color="#FFF" solid />
                    </LinearGradient>
                </TouchableOpacity>
            )}
        </View>
    );

    const SectionTitle = ({ title, icon }) => (
        <View style={styles.sectionTitleContainer}>
            <View style={styles.sectionTitleIconContainer}>
                <Icon name={icon} size={14} color={THEMECOLOR} solid />
            </View>
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.statusBarBackground} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={styles.scrollContent}>

                <View style={styles.contentContainer}>
                    {/* Personal Information */}
                    <View style={styles.section}>
                        <SectionTitle title="Personal Information" />
                        <View style={styles.card}>
                            {personalInfo.map((item, index) => (
                                <View key={`p-${index}`}>
                                    {renderInfoItem({ item })}
                                    {index < personalInfo.length - 1 && <View style={styles.divider} />}
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Preferences */}
                    <View style={styles.section}>
                        <SectionTitle title="Preferences" />
                        <View style={styles.card}>
                            {preferences.map((item, index) => (
                                <View key={`pref-${index}`}>
                                    {renderPreferenceItem({ item })}
                                    {index < preferences.length - 1 && <View style={styles.divider} />}
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Meter Details */}
                    <View style={styles.section}>
                        <SectionTitle title="Meter Details" />
                        <View style={styles.card}>
                            {meterInfo.map((item, index) => (
                                <View key={`m-${index}`}>
                                    {renderInfoItem({ item })}
                                    {index < meterInfo.length - 1 && <View style={styles.divider} />}
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
    },
    contentContainer: {
        paddingHorizontal: 20,
    },
    section: {
        marginTop: 10,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: responsiveFontSize(2),
        fontWeight: '700',
        color: theme.primaryText,
        letterSpacing: 0.3,
    },
    card: {
        backgroundColor: theme.cardBackground,
        borderRadius: 20,
        paddingVertical: 4,
        elevation: 4,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        borderWidth: 1,
        borderColor: theme.border,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 18,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
        borderWidth: 1,
        borderColor: theme.border,
    },
    infoContent: {
        flex: 1,
    },
    labelText: {
        fontSize: responsiveFontSize(1.4),
        color: theme.secondaryText,
        marginBottom: 4,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    valueText: {
        fontSize: responsiveFontSize(1.85),
        color: theme.primaryText,
        fontWeight: '600',
    },
    editBtn: {
        marginLeft: 12,
        borderRadius: 18,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: THEMECOLOR,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    editBtnGradient: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusBadgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        marginRight: 7,
    },
    statusText: {
        fontSize: responsiveFontSize(1.55),
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    divider: {
        height: 1,
        backgroundColor: theme.border,
        marginLeft: 76,
        marginRight: 18,
    },
});
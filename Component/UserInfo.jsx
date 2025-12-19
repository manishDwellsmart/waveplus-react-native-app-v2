import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, ScrollView } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/FontAwesome6';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';

export default function UserInfo({ route }) {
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
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Email',
            value: updateEmail > 0 ? updateEmail : responseData.emailId,
            edit: true,
            icon: 'envelope',
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Phone Number',
            value: updatePhone > 0 ? updatePhone : responseData.phoneNumber,
            edit: true,
            icon: 'phone',
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Flat No.',
            value: responseData.flatNo,
            icon: 'house',
            iconBg: '#FFFFFF',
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
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'SMS Preference',
            value: smsPreferenceText ? 'Enabled' : 'Disabled',
            edit: true,
            enabled: smsPreferenceText,
            icon: 'message',
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
    ];

    const meterInfo = [
        {
            fieldName: 'Meter Id',
            value: responseData.meterId,
            icon: 'gauge-high',
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Load Grid',
            value: responseData.loadGrid,
            icon: 'bolt',
            iconBg: '#FFFFFF',
            iconColor: '#6B7280',
        },
        {
            fieldName: 'Load DG',
            value: responseData.loadDg,
            icon: 'plug',
            iconBg: '#FFFFFF',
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

        <View style={Styles.infoRow}>
            <View style={[Styles.iconContainer, { backgroundColor: item.iconBg }]}>
                <Icon name={item.icon} size={20} color={item.iconColor} solid />
            </View>
            <View style={Styles.infoContent}>
                <Text style={Styles.labelText}>{item.fieldName}</Text>
                <Text style={Styles.valueText} numberOfLines={1}>{item.value}</Text>
            </View>
            {item.edit && (
                <TouchableOpacity
                    style={Styles.editBtn}
                    onPress={() => handleEdit(item.fieldName)}
                    activeOpacity={0.8}>
                    <LinearGradient
                        colors={['#FF8C42', '#F47A26']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={Styles.editBtnGradient}>
                        <Icon name="pen" size={12} color="#FFF" solid />
                    </LinearGradient>
                </TouchableOpacity>
            )}
        </View>
    );

    const renderPreferenceItem = ({ item }) => (
        <View style={Styles.infoRow}>
            <View style={[Styles.iconContainer, { backgroundColor: item.iconBg }]}>
                <Icon name={item.icon} size={20} color={item.iconColor} solid />
            </View>
            <View style={Styles.infoContent}>
                <Text style={Styles.labelText}>{item.fieldName}</Text>
                <View style={Styles.statusBadgeContainer}>
                    <View style={[
                        Styles.statusBadge,
                        {
                            backgroundColor: item.enabled ? '#ECFDF5' : '#FEF2F2',
                            borderWidth: 1,
                            borderColor: item.enabled ? '#A7F3D0' : '#FECACA'
                        }
                    ]}>
                        <View style={[
                            Styles.statusDot,
                            { backgroundColor: item.enabled ? '#10B981' : '#EF4444' }
                        ]} />
                        <Text style={[
                            Styles.statusText,
                            { color: item.enabled ? '#047857' : '#DC2626' }
                        ]}>
                            {item.value}
                        </Text>
                    </View>
                </View>
            </View>
            {item.edit && (
                <TouchableOpacity
                    style={Styles.editBtn}
                    onPress={() => handleEdit(item.fieldName)}
                    activeOpacity={0.8}>
                    <LinearGradient
                        colors={['#FF8C42', '#F47A26']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={Styles.editBtnGradient}>
                        <Icon name="pen" size={12} color="#FFF" solid />
                    </LinearGradient>
                </TouchableOpacity>
            )}
        </View>
    );

    const SectionTitle = ({ title, icon }) => (
        <View style={Styles.sectionTitleContainer}>
            <View style={Styles.sectionTitleIconContainer}>
                <Icon name={icon} size={14} color={THEMECOLOR} solid />
            </View>
            <Text style={Styles.sectionTitle}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={Styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={Styles.scrollContent}>

                <View style={Styles.contentContainer}>
                    {/* Personal Information */}
                    <View style={Styles.section}>
                        <SectionTitle title="Personal Information" />
                        <View style={Styles.card}>
                            {personalInfo.map((item, index) => (
                                <View key={`p-${index}`}>
                                    {renderInfoItem({ item })}
                                    {index < personalInfo.length - 1 && <View style={Styles.divider} />}
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Preferences */}
                    <View style={Styles.section}>
                        <SectionTitle title="Preferences" />
                        <View style={Styles.card}>
                            {preferences.map((item, index) => (
                                <View key={`pref-${index}`}>
                                    {renderPreferenceItem({ item })}
                                    {index < preferences.length - 1 && <View style={Styles.divider} />}
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Meter Details */}
                    <View style={Styles.section}>
                        <SectionTitle title="Meter Details" />
                        <View style={Styles.card}>
                            {meterInfo.map((item, index) => (
                                <View key={`m-${index}`}>
                                    {renderInfoItem({ item })}
                                    {index < meterInfo.length - 1 && <View style={Styles.divider} />}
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

const Styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },
    contentContainer: {
        paddingHorizontal: 20,
    },
    section: {
        marginTop: 20,
        marginBottom: 20,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: responsiveFontSize(2),
        fontWeight: '700',
        color: '#374151',
        letterSpacing: 0.3,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        paddingVertical: 4,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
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
        borderColor: '#E5E7EB',
    },
    infoContent: {
        flex: 1,
    },
    labelText: {
        fontSize: responsiveFontSize(1.4),
        color: '#9CA3AF',
        marginBottom: 4,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    valueText: {
        fontSize: responsiveFontSize(1.85),
        color: '#111827',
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
        backgroundColor: '#F3F4F6',
        marginLeft: 76,
        marginRight: 18,
    },
});
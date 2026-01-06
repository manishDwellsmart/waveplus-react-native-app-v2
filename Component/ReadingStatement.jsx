import { useState } from 'react';
import {
    Text,
    View,
    StyleSheet,
    FlatList,
    StatusBar,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

import getEnvVars from '../config/env.js';
import Ic_eb from '../Images/ic_eb.svg';
import Ic_dg from '../Images/ic_dg_24.svg';
import { useTheme } from '../utils/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);
const responsiveScreenWidth = (percentage) => (SCREEN_WIDTH * percentage) / 100;

function formatDate(ts) {
    return dayjs
        .utc(ts)
        .utcOffset(330)
        .format('DD MMM YYYY');
}

function formatTime(ts) {
    return dayjs
        .utc(ts)
        .utcOffset(330)
        .format('HH:mm');
}

function Reading_Statement({ route }) {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const { responseData } = route.params || {};
    const [readingData, setReadingData] = useState(responseData || []);

    return (
        <SafeAreaView style={styles.mainView} edges={['left', 'right', 'bottom']}>
            <StatusBar backgroundColor={theme.statusBarBackground} barStyle={theme.statusBarStyle} />
            <FlatList
                data={readingData}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item: value }) => (
                    <View style={styles.card}>
                        {/* Readings Section */}
                        <View style={styles.readingsContainer}>
                            {/* EB Reading */}
                            <View style={styles.readingBlock}>
                                <View style={styles.iconWrapper}>
                                    <Ic_eb width={20} height={20} />
                                </View>
                                <View style={styles.readingContent}>
                                    <Text style={styles.readingLabel} numberOfLines={1}>EB</Text>
                                    <Text style={styles.readingValue} numberOfLines={1}>
                                        {value.gridReading ?? 0}
                                    </Text>
                                    <Text style={styles.unitText} numberOfLines={1}>kWh</Text>
                                </View>
                            </View>

                            {/* Divider */}
                            <View style={styles.divider} />

                            {/* DG Reading */}
                            <View style={styles.readingBlock}>
                                <View style={styles.iconWrapper}>
                                    <Ic_dg width={20} height={20} />
                                </View>
                                <View style={styles.readingContent}>
                                    <Text style={styles.readingLabel} numberOfLines={1}>DG</Text>
                                    <Text style={styles.readingValue} numberOfLines={1}>
                                        {value.dgReading ?? 0}
                                    </Text>
                                    <Text style={styles.unitText} numberOfLines={1}>kWh</Text>
                                </View>
                            </View>
                        </View>

                        {/* Footer Section */}
                        <View style={styles.footer}>
                            <View style={styles.dateTimeContainer}>
                                <Text style={styles.dateText} numberOfLines={1}>
                                    {formatDate(value.ts)}
                                </Text>
                                <Text style={styles.timeText} numberOfLines={1}>
                                    {formatTime(value.ts)}
                                </Text>
                            </View>
                            <View style={styles.modeContainer}>
                                <Text style={styles.modeText} numberOfLines={2}>
                                    {value.readingMode ?? 'N/A'}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No readings found</Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        flex: 1,
        backgroundColor: theme.background,
    },
    listContent: {
        paddingBottom: 20,
        paddingTop: 8,
        paddingHorizontal: responsiveScreenWidth(2.5),
    },
    card: {
        width: '100%',
        marginVertical: 6,
        backgroundColor: theme.cardBackground,
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 8,
        elevation: 2,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 1,
        borderColor: theme.border,
    },
    readingsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    readingBlock: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 0,
    },
    iconWrapper: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
        flexShrink: 0,
    },
    readingContent: {
        flex: 1,
        minWidth: 0,
    },
    readingLabel: {
        fontSize: responsiveFontSize(1.3),
        color: theme.secondaryText,
        fontWeight: '600',
        marginBottom: 2,
    },
    readingValue: {
        fontSize: responsiveFontSize(1.9),
        color: theme.primaryText,
        fontWeight: '700',
        marginBottom: 1,
    },
    unitText: {
        fontSize: responsiveFontSize(1.2),
        color: theme.secondaryText,
        fontWeight: '500',
    },
    divider: {
        width: 1,
        height: 32,
        backgroundColor: theme.border,
        marginHorizontal: 10,
        flexShrink: 0,
    },
    footer: {
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 4,
        paddingHorizontal: 4,
        borderTopWidth: 1,
        borderTopColor: theme.border,
        minHeight: 40,
    },
    dateTimeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
        minWidth: 0,
        marginVertical: 4,
    },
    dateText: {
        fontSize: responsiveFontSize(1.4),
        color: theme.primaryText,
        fontWeight: '600',
        marginBottom: 2,
    },
    timeText: {
        fontSize: responsiveFontSize(1.4),
        color: theme.secondaryText,
    },
    modeContainer: {
        backgroundColor: theme.inputBackground,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginBottom: 4,
        borderRadius: 6,
        minWidth: 50,
        alignItems: 'center',
        flexShrink: 0,
    },
    modeText: {
        fontSize: responsiveFontSize(1.2),
        color: theme.primaryText,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: responsiveFontSize(1.8),
        color: theme.secondaryText,
    },
});

export default Reading_Statement;
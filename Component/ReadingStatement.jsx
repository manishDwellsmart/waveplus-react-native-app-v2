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
// import {
//     responsiveFontSize,
//     responsiveScreenWidth,
// } from 'react-native-responsive-dimensions';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

import getEnvVars from '../config/env.js';
import Ic_eb from '../Images/ic_eb.svg';
import Ic_dg from '../Images/ic_dg_24.svg';

// Screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Responsive helpers
const responsiveFontSize = (percentage) => Math.round((SCREEN_HEIGHT * percentage) / 100);
const responsiveScreenHeight = (percentage) => (SCREEN_HEIGHT * percentage) / 100;
const responsiveScreenWidth = (percentage) => (SCREEN_WIDTH * percentage) / 100;

// ENV
const themeColor = getEnvVars().THEMECOLOR;

function formatDate(ts) {
    return dayjs
        .utc(ts)
        .utcOffset(330)
        .format('DD MMM YYYY:HH:00');
}

function Reading_Statement({ route }) {
    const { responseData } = route.params;
    const [readingData, setReadingData] = useState(responseData);

    return (
        <SafeAreaView style={styles.mainView} edges={['bottom', 'left', 'right']}>
            <StatusBar backgroundColor={'white'} barStyle="dark-content" />
            <FlatList
                data={readingData}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item: value }) => (
                    <View style={styles.card}>
                        {/* 🔹 Top Values */}
                        <View style={styles.topInsideView}>
                            <View style={styles.cardItem}>
                                <Ic_eb width="22" />
                            </View>

                            <View style={styles.cardItem}>
                                <Text style={styles.readingValue}>
                                    {value.gridReading ?? 0}
                                </Text>
                            </View>

                            <View style={styles.cardItem}>
                                <Ic_dg width="22" />
                            </View>

                            <View style={styles.cardItem}>
                                <Text style={styles.readingValue}>
                                    {value.dgReading ?? 0}
                                </Text>
                            </View>
                        </View>

                        {/* 🔹 EB / DG labels */}
                        <View style={styles.topInsideView}>
                            <View style={styles.cardItem}>
                                <Text style={styles.title}>EB</Text>
                            </View>
                            <View style={styles.cardItem}>
                                <Text style={styles.k}>k</Text>
                            </View>
                            <View style={styles.cardItem}>
                                <Text style={styles.title}>DG</Text>
                            </View>
                            <View style={styles.cardItem}>
                                <Text style={styles.k}>k</Text>
                            </View>
                        </View>

                        {/* 🔹 Bottom Row */}
                        <View style={styles.bottomInsideView}>
                            <View
                                style={{
                                    width: '75%',
                                    alignItems: 'flex-start',
                                }}>
                                <Text style={styles.dateText}>
                                    {formatDate(value.ts)}
                                </Text>
                            </View>

                            <View style={styles.cardItem}>
                                <Text style={styles.modeText}>
                                    {value.readingMode ?? 0}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
                ListEmptyComponent={<Text>No Data Found...</Text>}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20, alignItems: 'center' }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: 'whitesmoke',
    },

    card: {
        marginTop: 10,
        width: responsiveScreenWidth(95),
        backgroundColor: 'white',
        paddingVertical: 10,
        paddingHorizontal: 5,
        borderRadius: 7,
        elevation: 2.5,
        alignItems: 'center',
        flexDirection: 'column',
    },

    topInsideView: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },

    cardItem: {
        width: '25%',
        alignItems: 'center',
        justifyContent: 'center',
    },

    readingValue: {
        color: 'black',
        fontSize: responsiveFontSize(2),
        fontWeight: '700',
    },

    title: {
        color: 'gray',
        fontSize: responsiveFontSize(1.7),
        fontWeight: '700',
    },

    k: {
        color: 'black',
        fontSize: responsiveFontSize(1.6),
    },

    bottomInsideView: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        marginTop: 5,
    },

    dateText: {
        color: 'black',
        fontSize: responsiveFontSize(1.5),
    },

    modeText: {
        color: 'black',
        fontSize: responsiveFontSize(1.2),
        textAlign: 'center',
    },
});

export default Reading_Statement;

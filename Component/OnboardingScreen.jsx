import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import * as Animatable from 'react-native-animatable';
import { useTheme } from '../utils/ThemeContext';

const THEMECOLOR = '#F47A26';
const THEMECOLOR_SECONDARY = '#939597';
const THEMECOLOR_VARIANT1 = '#F9A76A'; // lighter variant
const THEMECOLOR_VARIANT2 = '#D66A1F'; // darker variant

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#000428" barStyle="light-content" />
            <LinearGradient
                colors={[THEMECOLOR, THEMECOLOR_VARIANT1, THEMECOLOR_VARIANT2]}
                style={styles.background}
            >
                <View style={styles.header}>
                    <Animatable.Text
                        animation="fadeInDown"
                        duration={1500}
                        style={styles.logoText}
                    >
                        WavePlus
                    </Animatable.Text>
                </View>

                <Animatable.View
                    style={styles.footer}
                    animation="fadeInUpBig"
                >
                    <Text style={styles.title}>Smart Prepaid Electricity</Text>
                    <Text style={styles.text}>Monitor your power consumption, recharge instantly, and manage your prepaid meter with complete control—anytime, anywhere.</Text>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity onPress={() => navigation.replace('LoginPage')}>
                            <LinearGradient
                                colors={[THEMECOLOR, THEMECOLOR_VARIANT1]}
                                style={styles.button}
                            >
                                <Text style={styles.buttonText}>Get Started</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animatable.View>
            </LinearGradient>
        </View>
    );
};

const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000428',
    },
    background: {
        flex: 1,
        justifyContent: 'center',
    },
    header: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        flex: 1,
        backgroundColor: theme.cardBackground,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        paddingVertical: 50,
        paddingHorizontal: 30,
    },
    logoText: {
        color: '#fff',
        fontSize: responsiveFontSize(5.5),
        fontWeight: 'bold',
        letterSpacing: 1.5,
    },
    title: {
        color: theme.primaryText,
        fontSize: responsiveFontSize(3.2),
        fontWeight: 'bold',
        lineHeight: responsiveFontSize(4),
    },
    text: {
        color: theme.secondaryText,
        marginTop: 18,
        fontSize: responsiveFontSize(1.9),
        lineHeight: responsiveFontSize(2.8),
    },
    buttonContainer: {
        alignItems: 'flex-end',
        marginTop: 35,
    },
    button: {
        width: responsiveScreenWidth(40),
        height: responsiveScreenHeight(6.5),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 30,
        flexDirection: 'row',
        shadowColor: THEMECOLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2.2),
        letterSpacing: 0.5,
    },
});

export default OnboardingScreen;
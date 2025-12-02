import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
    StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import * as Animatable from 'react-native-animatable';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#000428" barStyle="light-content" />
            <LinearGradient
                colors={['#000428', '#004e92']}
                style={styles.background}
            >
                <View style={styles.header}>
                    {/* Placeholder for Logo if available, otherwise text */}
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
                    <Text style={styles.title}>Manage your finances with ease</Text>
                    <Text style={styles.text}>Sign in to get started with the most secure and seamless banking experience.</Text>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity onPress={() => navigation.replace('LoginPage')}>
                            <LinearGradient
                                colors={['#F47A26', '#F58F45']}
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

const styles = StyleSheet.create({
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
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingVertical: 50,
        paddingHorizontal: 30,
    },
    logoText: {
        color: '#fff',
        fontSize: responsiveFontSize(5),
        fontWeight: 'bold',
    },
    title: {
        color: '#05375a',
        fontSize: responsiveFontSize(3.5),
        fontWeight: 'bold',
    },
    text: {
        color: 'grey',
        marginTop: 15,
        fontSize: responsiveFontSize(2),
    },
    buttonContainer: {
        alignItems: 'flex-end',
        marginTop: 30,
    },
    button: {
        width: responsiveScreenWidth(40),
        height: responsiveScreenHeight(6),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
        flexDirection: 'row',
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2.2),
    },
});

export default OnboardingScreen;

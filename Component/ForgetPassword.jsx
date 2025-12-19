import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity, ActivityIndicator, Platform
} from 'react-native';
import { Modal } from 'react-native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import Clear from '../Images/clear.svg';
import axios from 'axios';
import getEnvVars from '../config/env.js';
const themeColor = getEnvVars().THEMECOLOR;

const url = getEnvVars();
const apiUrl = url.API_URL;

export default function ForgotPassword({ isVisible, close }) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const navigation = useNavigation();
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(false);

    const handleOTP = async () => {
        setLoading(true)
        if (username.length < 1 && email.length < 1) {
            setLoading(false);
            setErr("username and email does not match!");
        }
        else {
            const headers = {
                'UserId': username,
                'EmailId': email,
            };

            try {
                const response = await axios.post(
                    apiUrl + '/authenticate/forgotPassword',
                    data = {},
                    {
                        headers: headers,
                        timeout: 30000, // 30 seconds timeout
                    }
                );

                if (response.data.message.includes("New Password sent at your registered mail id")) {
                    setLoading(false);
                    navigation.replace("Change Password", { responseData: { username, email } });
                    setUsername('');
                    setEmail('');
                    setErr(null);
                }
                else {
                    setLoading(false)
                    setErr(response.data.message)
                }
            } catch (error) {
                setLoading(false);
                setErr("Invalid credential")
                console.error('Error:', error);
            }

        }
    }
    return (
        <Modal
            animationType="fade"
            transparent
            visible={isVisible}
            onRequestClose={close}
        >
            <View style={styles.mainView}>
                <View style={styles.modalView}>
                    <TouchableOpacity style={styles.clearModal} onPress={close}>
                        <Clear />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.title}>Forgot Password</Text>
                        <Text>
                            Enter your username and registered email address for which you want
                            to reset your password...
                        </Text>
                    </View>

                    <TextInput
                        style={styles.textInput}
                        placeholder="Enter Username"
                        placeholderTextColor="gray"
                        autoCapitalize="none"
                        autoComplete="off"
                        cursorColor="orange"
                        onChangeText={(username) => { setUsername(username) }}
                    />

                    <TextInput
                        style={styles.textInput}
                        placeholder="Enter email address"
                        placeholderTextColor="gray"
                        autoCapitalize="none"
                        autoComplete="off"
                        cursorColor="orange"
                        onChangeText={(email) => setEmail(email)}
                    />

                    {err ? <Text style={{ color: 'red', width: '100%', marginTop: 0, paddingTop: 0, }}>{err}</Text> : null}

                    <TouchableOpacity onPress={handleOTP} style={styles.Sendbtn}>
                        {loading ? (<ActivityIndicator size={'small'} color={'white'} />) : (<Text style={styles.txt}>Continue</Text>)}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

}

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        justifyContent: 'center',

        alignItems: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.6)',
    },

    modalView: {
        backgroundColor: 'white',
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        flexDirection: 'column',
        width: '90%',
        paddingHorizontal: 20,
        paddingVertical: 40,
        gap: 30,
        borderRadius: 10,
    },

    title: {
        fontSize: responsiveFontSize(2.6),
        color: themeColor,
        fontWeight: '700',
        marginBottom: 5,
        letterSpacing: 0.8
    },

    textInput: {
        width: '100%',
        paddingHorizontal: 5,
        borderWidth: 1,
        borderColor: 'gray',
        textAlign: 'left',
        borderRadius: 3,
        paddingVertical: Platform.OS === 'ios' ? 15 : 10,
        color: 'black'
    },

    Sendbtn: {
        backgroundColor: themeColor,
        paddingVertical: 10,
        paddingHorizontal: 40,
        width: '70%',
        alignItems: 'center',
        borderRadius: 50,
    },

    txt: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2.4),
    },

    clearModal: {
        backgroundColor: themeColor,
        padding: 5,
        borderRadius: 50,
        position: 'absolute',
        top: -15,
        right: -15,

    },

    clearText: {
        color: 'white',
        fontWeight: '900',
        fontSize: responsiveFontSize(3)
    }
});

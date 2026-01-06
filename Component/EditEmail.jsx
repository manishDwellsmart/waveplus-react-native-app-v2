import React, { useState } from 'react';
import {
    TextInput,
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { post } from './ApiService';
import { useNavigation } from '@react-navigation/native';
import { updateEmail } from './Redux-toolkit-reducer/updateEmail';
import Toast from 'react-native-toast-message';
import getEnvVars from '../config/env.js';
import { useTheme } from '../utils/ThemeContext';

themeColor = getEnvVars().THEMECOLOR;

function EditEmail({ route }) {
    const { responseData } = route.params;
    const [email, setEmail] = useState('');
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { theme } = useTheme();
    const styles = createStyles(theme);

    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    function handleEdit(userEmail) {
        setEmail(userEmail);
        if (regex.test(userEmail)) {
            setErr(null);
        } else {
            setErr('Email is not valid');
        }
    }

    function changeEmail() {
        if (!email || !regex.test(email)) {
            setErr('Email is not valid');
            return;
        }
        setLoading(true);
        try {
            responseData.emailId = email;
            const emailId = responseData.emailId;
            post('/userservice/updateCustomer', { emailId }).then(response => {
                setLoading(false);
                if (response) {
                    Toast.show({
                        type: 'success',
                        text1: 'Success',
                        text2: 'Email updated successfully',
                        visibilityTime: 2000,
                        autoHide: true,
                        topOffset: 30,
                        bottomOffset: 40,
                        position: 'top',
                        style: {
                            backgroundColor: 'green',
                            borderRadius: 8,
                        },
                        textStyle: {
                            color: 'white',
                        },
                    });

                    dispatch(updateEmail(email));

                    setTimeout(() => {
                        navigation.goBack();
                    }, 2000);
                } else {
                    setLoading(false);
                    Alert.alert('Session expired, please log in again');
                }
            });
        } catch (error) {
            setLoading(false);
            console.error(error);
        }
    }

    return (
        <View style={styles.mainView}>
            <Toast />

            {loading ? (
                <View style={styles.loadingView}>
                    <ActivityIndicator size="large" color="#F47A26" />
                </View>
            ) : (
                <View style={styles.mainUI}>
                    <Text style={styles.title}>Email Id</Text>
                    <TextInput
                        cursorColor={'gray'}
                        autoCapitalize="none"
                        autoComplete="off"
                        style={styles.textInput}
                        placeholderTextColor={'gray'}
                        value={email}
                        onChangeText={text => handleEdit(text)}
                        placeholder=" enter your new email"
                    />
                    {email.length < 10 ? (
                        <Text style={{ color: 'red', marginLeft: 5 }}> {err} </Text>
                    ) : null}
                    <TouchableOpacity
                        style={styles.btnView}
                        onPress={changeEmail}
                        activeOpacity={0.8}>
                        <Text style={styles.btnText}>Submit</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

export default EditEmail;

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        backgroundColor: theme.background,
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'start',
        width: '100%',
    },
    loadingView: {
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainUI: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'start',
        height: '50%',
        marginLeft: 15,
        marginRight: 15,
        backgroundColor: theme.cardBackground,
        borderRadius: 20,
        paddingHorizontal: 15,
        width: '90%',
    },
    title: {
        marginLeft: 5,
        fontWeight: 'bold',
        fontSize: 18,
        color: theme.secondaryText,
    },
    textInput: {
        paddingHorizontal: 5,
        backgroundColor: theme.inputBackground,
        marginTop: 20,
        borderColor: theme.success,
        borderBottomWidth: 1,
        color: theme.primaryText,
        width: '100%',
    },
    btnView: {
        width: '100%',
        paddingHorizontal: 30,
        paddingVertical: 10,
        backgroundColor: '#F97316',
        marginTop: 30,
        borderRadius: 50,
    },
    btnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 20,
        textAlign: 'center',
    },
});

import {
    TextInput,
    View,
    Text,
    Alert,
    ActivityIndicator,
    StyleSheet,
    TouchableOpacity
} from 'react-native';
import { useState } from 'react';
import { post } from './ApiService';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { updatePhone } from './Redux-toolkit-reducer/updatePhoneAndEmail';
import Toast from 'react-native-toast-message';
import getEnvVars from '../config/env.js';
import { useTheme } from '../utils/ThemeContext';

themeColor = getEnvVars().THEMECOLOR;

function EditPhone({ route }) {
    const { responseData } = route.params;
    const [phone, setPhone] = useState('');
    const [err, seterr] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { theme } = useTheme();
    const styles = createStyles(theme);

    async function handleEdit(value) {
        if (value.length < 10) {
            seterr('mobile number should be 10 digit');
        }
        setPhone(value);
    }

    async function updateNumber() {
        try {
            if (phone.length === 10) {
                setLoading(true);
                responseData.phoneNumber = phone;
                const phoneNumber = responseData.phoneNumber;
                post('/userservice/updateCustomer', { phoneNumber }).then(response => {
                    if (response) {
                        Toast.show({
                            type: 'success',
                            text1: 'Success',
                            text2: 'Phone number updated successfully',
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

                        dispatch(updatePhone(phone));

                        setTimeout(() => {
                            navigation.goBack();
                        }, 2000);
                    } else {
                        setLoading(false);
                        Alert.alert('Session expired, Login again');
                    }
                });
            } else {
                seterr('mobile number should be 10 digit');
            }
        } catch (err) {
            setLoading(false);
            console.log(err);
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
                <View style={styles.phoneview}>
                    <Text style={styles.phoneText}>Phone Number</Text>
                    <TextInput
                        cursorColor={'gray'}
                        keyboardType="numeric"
                        maxLength={10}
                        style={styles.textInput}
                        placeholderTextColor={'gray'}
                        value={phone}
                        onChangeText={text => handleEdit(text)}
                        placeholder=" enter your new phone number"
                    />

                    {phone.length < 10 ? (
                        <Text style={{ color: 'red' }}> {err} </Text>
                    ) : null}

                    <TouchableOpacity
                        style={styles.updateBtnView}
                        onPress={updateNumber}
                        activeOpacity={0.8}>
                        <Text style={styles.submitText}>Submit</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

export default EditPhone;

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        backgroundColor: theme.background,
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    loadingView: {
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    phoneview: {
        paddingHorizontal: 15,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'start',
        height: '50%',
        backgroundColor: theme.cardBackground,
        borderRadius: 20,
        width: '90%',
    },
    textInput: {
        backgroundColor: theme.inputBackground,
        marginTop: 20,
        borderColor: theme.success,
        borderBottomWidth: 1,
        color: theme.primaryText,
        width: '100%',
    },
    phoneText: {
        marginLeft: 5,
        fontWeight: 'bold',
        fontSize: 18,
        color: theme.secondaryText,
    },
    updateBtnView: {
        minWidth: '100%',
        borderRadius: 50,
        paddingHorizontal: 30,
        paddingVertical: 10,
        marginTop: 30,
        backgroundColor: getEnvVars().THEMECOLOR,
    },
    submitText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 20,
        textAlign: 'center',
    },
});

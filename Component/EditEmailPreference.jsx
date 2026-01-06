import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import getEnvVars from '../config/env.js';
import { post } from './ApiService.js';
import { updateEmailPrefence } from './Redux-toolkit-reducer/updateEmailPreference.js';
import { useTheme } from '../utils/ThemeContext';
const themeColor = getEnvVars().THEMECOLOR;


function EditEmailPreference({ route }) {
    const { responseData } = route.params;
    const [selectedItem, setSelectedItem] = useState('Disable');
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { theme } = useTheme();
    const styles = createStyles(theme);


    useEffect(() => {
        const pref = responseData.emailPreference;
        if (pref === 'Y') {
            setSelectedItem('Enable');
        } else if (pref === 'N') {
            setSelectedItem('Disable');
        }
    }, []);


    const handleSubmit = async () => {
        setLoading(true);
        const emailPreference = selectedItem === 'Enable' ? 'Y' : 'N';
        try {
            const response = await post('/userservice/updateCustomer', { emailPreference });
            setLoading(false);
            if (response) {
                Toast.show({
                    type: 'success',
                    text1: 'Success',
                    text2: 'Email Preference updated',
                    visibilityTime: 1500,
                    autoHide: true,
                    position: 'top',
                    topOffset: 30,
                    style: {
                        backgroundColor: 'green',
                        borderRadius: 8,
                    },
                    textStyle: {
                        color: 'white',
                    },
                });
                responseData.emailPreference = emailPreference;
                dispatch(updateEmailPrefence(emailPreference));
                setTimeout(() => {
                    navigation.goBack();
                }, 1000);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Update failed',
                });
            }
        } catch (error) {
            setLoading(false);
            console.error('Update error:', error);
            Toast.show({
                type: 'error',
                text1: 'An error occurred',
            });
        }
    };

    return (
        <View style={styles.mainView}>
            <Toast />
            {loading ? (
                <View style={styles.loadingView}>
                    <ActivityIndicator size="large" color="#F47A26" />
                </View>
            ) : (
                <View style={styles.mainUI}>
                    <Text style={[styles.title, { marginTop: 20 }]}>Choose Preference</Text>

                    <View style={styles.radioGroup}>
                        {['Enable', 'Disable'].map((item) => (
                            <TouchableOpacity key={item} style={styles.radioItem} onPress={() => setSelectedItem(item)}>
                                <View style={styles.radioCircle}>
                                    {selectedItem === item && <View style={styles.selectedDot} />}
                                </View>
                                <Text style={styles.radioLabel}>{item}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity style={styles.btnView} onPress={handleSubmit}>
                        <Text style={styles.btnText}>Submit</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

export default EditEmailPreference;

const createStyles = (theme) => StyleSheet.create({
    mainView: {
        backgroundColor: theme.background,
        height: '100%',
        justifyContent: 'center',
        width: '100%',
    },
    loadingView: {
        flex: 1,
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
    radioGroup: {
        marginTop: 20,
    },
    radioItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    radioCircle: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: theme.secondaryText,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    selectedDot: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: '#F97316',
    },
    radioLabel: {
        fontSize: 16,
        color: theme.primaryText,
    },
});

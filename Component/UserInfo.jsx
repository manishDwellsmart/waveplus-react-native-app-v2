import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { responsiveFontSize } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';
import getEnvVars from '../config/env.js';
import Edit_icon from '../Images/edit-button.svg';
themeColor = getEnvVars().THEMECOLOR;
import { useSelector } from 'react-redux';


export default function UserInfo({ route }) {
    const { responseData } = route.params;
    const navigation = useNavigation();
    const updatePhone = useSelector(state => state.phone.value);
    const updateEmail = useSelector(state => state.email.value);
    const updateEmailPreference = useSelector(state => state.emailPreference.value);
    const emailPreferenceText = updateEmailPreference ? updateEmailPreference : responseData.emailPreference;
    const upodateSmsPreference = useSelector(state => state.smsPreference.value);
    const smsPreferenceText = upodateSmsPreference ? upodateSmsPreference : responseData.smsPreference;

    const data = [
        {
            fieldName: 'User Name',
            value: responseData.username,
        },
        {
            fieldName: 'Email',
            value: updateEmail > 0 ? updateEmail : responseData.emailId,
            edit: true,
        },
        {
            fieldName: 'Email Preference',
            value: emailPreferenceText === 'Y' ? 'Enabled' : 'Disabled',
            edit: true,
        },

        {
            fieldName: 'Phone Number',
            value: updatePhone > 0 ? updatePhone : responseData.phoneNumber,
            edit: true,
        },
        {
            fieldName: 'SMS Preference',
            value: smsPreferenceText ? 'Enabled' : 'Disabled',
            edit: true,
        },
        {
            fieldName: 'Flat No.',
            value: responseData.flatNo,
        },

        {
            fieldName: 'Meter Id',
            value: responseData.meterId,
        },


        {
            fieldName: 'Load Grid',
            value: responseData.loadGrid,
        },

        {
            fieldName: 'Load DG',
            value: responseData.loadDg,
        },
    ];

    const handleEdit = value => {
        if (value === 'Email') {
            navigation.navigate('Change Email ID', { responseData: responseData });
        } else if (value === 'Email Preference') {
            navigation.navigate('Edit Email Preference', { responseData: responseData });
        }
        else if (value === 'Phone Number') {
            navigation.navigate('Change Phone Number', { responseData: responseData });
        }
        else if (value === 'SMS Preference') {
            navigation.navigate('Edit SMS Preference', { responseData: responseData });
        }
    };

    return (
        <View style={Styles.mainView}>
            <View style={Styles.flatView}>
                {responseData ? (
                    <FlatList
                        data={data}
                        showsVerticalScrollIndicator={false}
                        style={{ width: '95%', marginBottom: 30 }}
                        renderItem={({ item }) => (
                            <View style={Styles.listView}>
                                <View style={Styles.itemView}>
                                    <Text style={Styles.itemKeyText}>{item.fieldName}</Text>
                                    {item.edit ? (
                                        <TouchableOpacity
                                            onPress={() => handleEdit(item.fieldName)}>
                                            <Edit_icon />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                                <Text style={Styles.itemValueText}>{item.value}</Text>
                            </View>
                        )}
                    />
                ) : (
                    <Text>No Data</Text>
                )}
            </View>
        </View>
    );
}

const Styles = StyleSheet.create({
    mainView: {
        flex: 1,
        backgroundColor: 'white',
    },
    flatView: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        backgroundColor: 'white',
    },
    listView: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'start',
        backgroundColor: 'whitesmoke',
        paddingVertical: 10,
        paddingHorizontal: 5,
        borderRadius: 10,
        marginTop: 10,
        gap: 10,
    },
    itemView: {
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexDirection: 'row',
    },
    itemKeyText: {
        color: themeColor,
        marginLeft: 10,
        fontWeight: 'bold',
        fontSize: responsiveFontSize(2),
    },
    itemValueText: {
        color: 'gray',
        marginLeft: 10,
        fontSize: responsiveFontSize(2),
    },
});
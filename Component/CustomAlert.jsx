import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import getEnvVars from '../config/env.js';
import {
    responsiveFontSize,
    responsiveScreenFontSize,
} from 'react-native-responsive-dimensions';

const CustomAlert = ({ isVisible, message, onConfirm }) => {

    themeColor = getEnvVars().THEMECOLOR;
    return (
        <Modal isVisible={isVisible}>
            <View style={styles.modalContainer}>
                <Text style={styles.title}>Pending</Text>
                <Text style={styles.message}>{message}</Text>

                <TouchableOpacity style={styles.okbutton} onPress={onConfirm} activeOpacity={0.7} >
                    <Text style={styles.okbuttonText}>OK</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    title: {
        color: 'red',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    message: {
        fontSize: responsiveFontSize(2.1),
        marginBottom: 20,
        textAlign: 'center',
    },
    okbuttonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: responsiveScreenFontSize(2.2),
        letterSpacing: 0.7,
        // 

    },
    okbutton: {
        paddingHorizontal: 32,
        paddingVertical: 10,
        backgroundColor: '#F97316',
        borderRadius: 50,

    }
});

export default CustomAlert;

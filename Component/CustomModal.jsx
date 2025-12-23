import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import getEnvVars from '../config/env';

const themeColor = getEnvVars().THEMECOLOR;

const CustomModal = ({ visible, onClose }) => {
    const handleClose = () => {
        console.log('Closing modal');
        onClose();
    };

    return (
        <Modal animationType="fade" transparent visible={visible} onRequestClose={handleClose}>
            <View style={styles.mainView}>
                <View style={styles.loader}>
                    <Text style={styles.text}>OTP Sent</Text>
                    <Text>Please check your registered mail</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.okbtn}>
                        <Text style={{ color: 'white', fontWeight: 'bold' }}>OK</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    loader: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 30,
        paddingHorizontal: 20,
        borderRadius: 10,
    },
    text: {
        color: 'green',
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 10,
    },
    okbtn: {
        paddingVertical: 10,
        paddingHorizontal: 40,
        backgroundColor: themeColor,
        marginTop: 20,
        borderRadius: 50,
    },
});

export default CustomModal;


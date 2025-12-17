import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';


export default function Slow_Internet() {
    const [isSlowNetwork, setIsSlowNetwork] = useState(false);

    useEffect(() => {
        const checkNetworkSpeed = async () => {
            try {
                const startTime = new Date().getTime();
                await new Promise(resolve => setTimeout(resolve, 3000));

                const endTime = new Date().getTime();
                const speed = 3000 / (endTime - startTime);
                const threshold = 100;

                if (speed > threshold) {
                    setIsSlowNetwork(true);
                } else {
                    setIsSlowNetwork(false);
                }
            } catch (error) {
                console.error('Error checking network speed', error);
                setIsSlowNetwork(false);
            }
        };

        const unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                checkNetworkSpeed();
            } else {
                setIsSlowNetwork(false);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);
    return (
        <>
            {isSlowNetwork ?
                <View style={styles.mainView}>
                    <Text style={styles.msg}>Week Connection</Text>
                </View> : null}
        </>
    )
}


const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        width: '100%',
        paddingVertical: 5
    },

    msg: {
        color: 'white'
    }
})
import { View, Text, TouchableOpacity } from 'react-native';
import {
    responsiveScreenFontSize,
    responsiveScreenWidth,
} from 'react-native-responsive-dimensions';
import getEnvVars from '../config/env.js';

themeColor = getEnvVars().THEMECOLOR;
import { useNavigation } from '@react-navigation/native';

function Admin() {
    const navigation = useNavigation();
    function handleBack() {
        navigation.goBack();
    }

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: "white" }}>
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: responsiveScreenWidth(90),
                    marginBottom: 20
                }}>
                <Text
                    style={{
                        color: themeColor,
                        fontWeight: '700',
                        marginBottom: 10,
                        letterSpacing: 1,
                        fontSize: responsiveScreenFontSize(8),
                    }}>
                    SORRY
                </Text>
                <Text
                    style={{
                        color: 'black',
                        textAlign: 'center',
                        letterSpacing: 0.5,
                        fontSize: responsiveScreenFontSize(2),
                    }}>
                    {' '}
                    You are not authorized to access this app. This app is only for
                    Resident...
                </Text>

                <TouchableOpacity onPress={handleBack}>
                    <Text style={{ color: "white", paddingHorizontal: 20, paddingVertical: 5, backgroundColor: themeColor, marginTop: 30, fontSize: responsiveScreenFontSize(3), fontWeight: "bold", borderRadius: 5 }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

export default Admin;

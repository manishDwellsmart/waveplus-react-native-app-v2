// const {
//     ScrollView,
//     Text,
//     View,
//     StyleSheet,
//     Dimensions,
//     Alert,
//     TouchableOpacity
// } = require('react-native');
// import { useNavigation } from '@react-navigation/native';
// import { useEffect, useState } from 'react';
// import { useSelector } from 'react-redux';
// import { post } from './ApiService';
// import getEnvVars from '../config/env.js';
// // import {
// //     responsiveFontSize,
// //     responsiveScreenFontSize,
// // } from 'react-native-responsive-dimensions';
// import Up from '../Images/up-arrowsvg.svg';
// import Down from '../Images/down-arrow.svg';


// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
// const scale = SCREEN_WIDTH / 375;
// const normalize = size =>
//     Platform.OS === 'ios'
//         ? Math.round(size * scale)
//         : Math.round(size * scale) - 2;
// const getFontSize = size => normalize(size);

// themeColor = getEnvVars().THEMECOLOR;

// function Recharge_History(props) {
//     const navigation = useNavigation();
//     const { rechargeData } = props;
//     const [transactionData, setTransactionData] = useState([]);
//     const [allTransaction, setAllTransaction] = useState([]);

//     const newRecharge = useSelector(state => state.balance.value);

//     function transactionHandler() {
//         if (newRecharge > 0) {
//             navigation.navigate('All Transaction', { responseData: allTransaction });
//         } else {
//             navigation.navigate('All Transaction', { responseData: rechargeData });
//         }
//     }
//     var lastRechargeData = [];

//     useEffect(() => {
//         if (newRecharge > 0) {
//             post('/userservice/userfullview', rechargeData.authKey)
//                 .then(data => {
//                     const Data = data.data;
//                     setAllTransaction(Data);
//                     var updatedData = [];
//                     for (var j = 0; j < 5; j++) {
//                         if (Data.entityObject.accountTransactions[j]) {
//                             updatedData.push(Data.entityObject.accountTransactions[j]);
//                         }
//                     }
//                     setTransactionData(updatedData);
//                 })
//                 .catch(error => {
//                     console.error('Error fetching transaction data:', error);
//                 });
//         } else {
//             console.log('newRecharge is empty...');
//         }
//     }, [newRecharge]);

//     for (var i = 0; i < 5; i++) {
//         if (rechargeData.entityObject.accountTransactions[i]) {
//             lastRechargeData[i] = rechargeData.entityObject.accountTransactions[i];
//         } else {
//             console.log('No Recharge Found!');
//         }
//     }

//     function handlePaymentMode(mode) {
//         if (mode === 'Auto') {
//             return <Down />;
//         } else {
//             return <Up />;
//         }
//     }

//     return (
//         <>
//             <View animation={'slideInUp'} duration={2500} style={styles.mainView}>
//                 <View style={styles.topView}>
//                     <Text style={styles.header}>Recent Transactions</Text>
//                     <TouchableOpacity
//                         style={{ paddingTop: 3, paddingBottom: 3 }}
//                         onPress={transactionHandler}
//                         activeOpacity={0.8}>
//                         <Text style={styles.seeAllText}>See All </Text>
//                     </TouchableOpacity>
//                 </View>

//                 <View style={styles.cardMainView}>
//                     <View style={styles.cardMain}>
//                         {transactionData.length !== 0
//                             ? transactionData.map((userData, id) => (
//                                 <View key={id} style={styles.arrowView}>
//                                     <View style={styles.card}>
//                                         {handlePaymentMode(userData.txnMode)}
//                                     </View>
//                                     <View>
//                                         <Text style={{ textAlign: 'center', color: 'black' }}>
//                                             &#8377;{userData.txnAmt}
//                                         </Text>
//                                     </View>
//                                 </View>
//                             ))
//                             : lastRechargeData.map((userData, id) => (
//                                 <View
//                                     key={id}
//                                     style={{
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         justifyContent: 'center',
//                                     }}>
//                                     <View style={styles.card}>
//                                         <Text style={{ color: 'white', fontWeight: 'bold' }}>
//                                             {handlePaymentMode(userData.txnMode)}
//                                         </Text>
//                                     </View>
//                                     <View style={styles.amtView}>
//                                         <Text style={styles.amtText}>
//                                             &#8377;{userData.txnAmt}
//                                         </Text>
//                                     </View>
//                                 </View>
//                             ))}
//                     </View>
//                 </View>
//             </View>
//         </>
//     );
// }

// const styles = StyleSheet.create({
//     mainView: {
//         flex: 1,
//         width: '100%',
//         paddingBottom: 10,
//         height: '100%',
//     },
//     topView: {
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         flexDirection: 'row',
//         width: '100%',
//     },
//     header: {
//         marginLeft: 10,
//         color: '#F97316',
//         fontWeight: 'bold',
//         marginBottom: 4,
//         fontSize: responsiveFontSize(2),
//         letterSpacing: 0.8,
//     },
//     card: {
//         width: 45,
//         height: 45,
//         backgroundColor: '#F97316',
//         borderBottomRightRadius: 10,
//         borderTopLeftRadius: 10,
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//     },
//     seeAllText: {
//         marginRight: 10,
//         color: '#F97316',
//         letterSpacing: 0.8,
//         fontWeight: 'bold',
//     },
//     cardMainView: {
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         width: '100%',
//         marginTop: 5,
//     },

//     cardMain: {
//         display: 'flex',
//         justifyContent: 'space-around',
//         alignItems: 'center',
//         flexDirection: 'row',
//         backgroundColor: 'white',
//         width: '95%',
//         borderRadius: 10,
//         paddingHorizontal: 10,
//         paddingVertical: 15,
//         marginTop: 5,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.3,
//         shadowRadius: 4,
//         elevation: 4,
//     },
//     arrowView: {
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//     },
//     amtView: {
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         flexDirection: 'row',
//     },
//     amtText: {
//         textAlign: 'center',
//         color: 'black',
//         marginTop: 5,
//         fontSize: responsiveScreenFontSize(1.5),
//     },
// });

// export default Recharge_History;

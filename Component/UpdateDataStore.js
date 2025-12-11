import { configureStore } from '@reduxjs/toolkit';
import  balanceSlice  from './Redux-toolkit-reducer/updateBalance';
import  updatePhoneSlice  from './Redux-toolkit-reducer/updatePhoneAndEmail';
import  updateEmailSlice  from './Redux-toolkit-reducer/updateEmail';
import  updateEmailPreferenceSlice  from './Redux-toolkit-reducer/updateEmailPreference';
import  updateSmsPreferenceSlice  from './Redux-toolkit-reducer/updateSmsPreference';
import  notificationSlice  from './Redux-toolkit-reducer/notification';
import labelSlice from './Redux-toolkit-reducer/transactionDropdown';



export const store = configureStore({
  reducer: {
    balance: balanceSlice, phone: updatePhoneSlice, email: updateEmailSlice,
    emailPreference: updateEmailPreferenceSlice,
    smsPreference: updateSmsPreferenceSlice,
    notification: notificationSlice, label: labelSlice
  },
})




// balance :  for update balance after recharge in Home Screen
// phone :  for update and show user phone number in userInfo component
// email :  for update and show user email in userInfo component
// notification :  for add notification in notification component
// label :  for update and show dropdown label in All Transactions component


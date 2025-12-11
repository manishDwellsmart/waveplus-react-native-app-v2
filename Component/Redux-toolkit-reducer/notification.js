import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value : 0,
}

export const notificationSlice = createSlice({
    name:'showNotification',
    initialState,
    reducers:{
        showNotification:(state, action)=>{
            state.value = action.payload;
        }
    }
});

export const {showNotification} = notificationSlice.actions;
export default notificationSlice.reducer;
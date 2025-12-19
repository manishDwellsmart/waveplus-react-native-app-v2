import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value: 0,
    unreadCount: 0,
}

export const notificationSlice = createSlice({
    name: 'showNotification',
    initialState,
    reducers: {
        showNotification: (state, action) => {
            state.value = action.payload;
        },
        updateUnreadCount: (state, action) => {
            state.unreadCount = action.payload;
        }
    }
});

export const { showNotification, updateUnreadCount } = notificationSlice.actions;
export default notificationSlice.reducer;
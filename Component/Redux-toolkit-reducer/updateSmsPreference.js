import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value: null,
}

export const updateSmsPreferenceSlice = createSlice({
    name: "updateSmsPreference",
    initialState,
    reducers: {
        updateSmsPreference: (state, action) => {
            state.value = action.payload;
        }
    }
});
export const { updateSmsPreference } = updateSmsPreferenceSlice.actions;

export default updateSmsPreferenceSlice.reducer;
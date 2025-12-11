import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value: null,
}

export const updateEmailPreferenceSlice = createSlice({
    name: "updateEmailPrefence",
    initialState,
    reducers: {
        updateEmailPrefence: (state, action) => {
            state.value = action.payload;
        }
    }
});
export const { updateEmailPrefence } = updateEmailPreferenceSlice.actions;

export default updateEmailPreferenceSlice.reducer;
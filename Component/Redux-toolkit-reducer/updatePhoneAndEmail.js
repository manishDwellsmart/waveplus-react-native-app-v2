// This is updatePhone Slice. don't confuse from its name. At the starting i want to put both email and phone slice in the same file.



import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value:0
}

export const updatePhoneSlice = createSlice({
    name : "updatePhone",
    initialState,
    reducers:{
        updatePhone:(state, action) =>
        {
            state.value = action.payload;
        }
    }
});

export const {updatePhone} = updatePhoneSlice.actions;

export default updatePhoneSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    value:0
}


export const updateEmailSlice = createSlice({
    name : "updateEmail",
    initialState,
    reducers:{
        updateEmail:(state, action) =>
        {
            state.value = action.payload;
        }
    }
});

export const {updateEmail} = updateEmailSlice.actions;

export default updateEmailSlice.reducer;
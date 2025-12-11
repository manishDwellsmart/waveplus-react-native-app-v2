import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    label : '',
}

export const labelSlice = createSlice({
    name:'updateLabel',
    initialState,
    reducers:{
        updateLabel:(state,action)=>{
            state.label = action.payload
        }
    }
});

export const {updateLabel} = labelSlice.actions;
export default labelSlice.reducer;

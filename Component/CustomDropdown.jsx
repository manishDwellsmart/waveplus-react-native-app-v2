import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useDispatch } from 'react-redux';
import { updateLabel } from './Redux-toolkit-reducer/transactionDropdown';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons/faFilter';
import getEnvVars from '../config/env';


const CustomDropdown = () => {
    const [selectedLabel, setSelectedLabel] = useState('All');
    const [value, setValue] = useState('all');
    const dispatch = useDispatch();
    const { THEMECOLOR } = getEnvVars();

    const data = [
        { label: 'All', value: 'all' },
        { label: 'Debit', value: 'Debit' },
        { label: 'Credit', value: 'Credit' },
        { label: 'Recharge', value: 'Recharge' },
    ];

    useEffect(() => {
        dispatch(updateLabel(value));
    }, [value, dispatch]);

    return (
        <View style={styles.container}>
            <Dropdown
                style={styles.dropdown}
                containerStyle={styles.dropdownContainer}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                data={data}
                renderRightIcon={() => <FontAwesomeIcon color={THEMECOLOR} icon={faFilter} />}
                maxHeight={220}
                labelField="label"
                valueField="value"
                placeholder={''}
                value={`${selectedLabel}`}
                onFocus={() => setSelectedLabel('')}
                onBlur={() => setSelectedLabel(selectedLabel || 'All')}
                onChange={(item) => {
                    setValue(item.value);
                    setSelectedLabel(item.label);
                }}
                itemTextStyle={{ color: 'gray' }}
                dropdownPosition="auto"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    dropdown: {
        width: 120,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    dropdownContainer: {
        minWidth: 120,
        maxWidth: 150,
        backgroundColor: 'white',
        borderRadius: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        zIndex: 1000,
    },
    placeholderStyle: {
        fontSize: 14,
    },
    selectedTextStyle: {
        fontSize: 14,
    },
});

export default CustomDropdown;

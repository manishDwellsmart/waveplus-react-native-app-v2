import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useDispatch } from 'react-redux';
import { updateLabel } from './Redux-toolkit-reducer/transactionDropdown';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons/faFilter';
import getEnvVars from '../config/env';
import { getLineHeight } from 'antd/es/theme/internal';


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
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '60%',
    },
});

export default CustomDropdown;

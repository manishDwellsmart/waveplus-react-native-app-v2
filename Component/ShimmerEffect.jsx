import { View, Text,FlatList } from 'react-native'
import React from 'react';
import {createShimmerPlaceholder} from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import {
    responsiveScreenHeight,
    responsiveScreenWidth,
  } from 'react-native-responsive-dimensions';

const ShimmerEffect = () => {
    const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
  return (
    <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          backgroundColor: 'whitesmoke',
        }}>
        <FlatList
          showsVerticalScrollIndicator={false}
          style={{marginTop: 60}}
          data={[1, 1, 1, 1, 1, 1, 1, 1, 1]}
          renderItem={({item, index}) => {
            return (
              <ShimmerPlaceholder
                style={{
                  height: responsiveScreenHeight(15),
                  width: responsiveScreenWidth(95),
                  marginTop: 10,
                  borderRadius: 10,
                }}
                colors={['#FF5733', '#33FF57', 'blue']}></ShimmerPlaceholder>
            );
          }}
        />
      </View>
  )
}

export default ShimmerEffect
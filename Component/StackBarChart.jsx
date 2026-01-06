import React, { useState } from "react";
import { View, Text, StyleSheet, Dimensions, Modal, TouchableOpacity, TouchableWithoutFeedback, StatusBar, Platform } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import getEnvVars from "../config/env.js";
import Ic_eb from "../Images/ic_eb.svg";
import Ic_dg from "../Images/ic_dg_24.svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Animatable from "react-native-animatable";
import { responsiveScreenHeight } from "react-native-responsive-dimensions";
import { useTheme } from '../utils/ThemeContext';

const themeColor = getEnvVars().THEMECOLOR;
const GRIDCOLOR = "#3183cbff";
const DGCOLOR = "#FF6B35";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const isTablet = () => {
  const pixelDensity = Dimensions.get('window').scale;
  const adjustedWidth = SCREEN_WIDTH * pixelDensity;
  const adjustedHeight = SCREEN_HEIGHT * pixelDensity;

  if (pixelDensity < 2 && (adjustedWidth >= 1000 || adjustedHeight >= 1000)) {
    return true;
  }
  return SCREEN_WIDTH >= 768;
};

const getResponsiveValue = (phoneValue, tabletValue) => {
  return isTablet() ? tabletValue : phoneValue;
};

const StackBarChart = ({ userdata }) => {
  const [showModal, setShowModal] = useState(false);
  const [tooltipContent, setTooltipContent] = useState(null);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const styles = createStyles(theme);

  React.useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const invoices = userdata.invoices.slice().reverse();

  const chartData = invoices.map((item) => {

    const monthName = item.billingMonth.slice(0, 3);
    return {
      label: monthName,
      stacks: [
        { value: item.unitConsumedGrid, color: GRIDCOLOR },
        { value: item.unitConsumedDg, color: DGCOLOR },
      ],
      gridUnits: item.unitConsumedGrid,
      dgUnits: item.unitConsumedDg,
      gridAmount: item.totalGridCharges,
      dgAmount: item.totalDGCharges,
      labelWidth: getResponsiveValue(28, 35),
    };
  });

  const maxValue = Math.max(...chartData.map(item => (item.stacks[0].value || 0) + (item.stacks[1].value || 0)));
  const getRoundedMax = (value) => {
    return Math.ceil(value / 100) * 100;
  };

  const roundedMaxValue = getRoundedMax(maxValue);
  const stepValue = 100;


  const isDeviceTablet = isTablet();
  const barWidth = getResponsiveValue(15, 25);
  const spacing = getResponsiveValue(10, 18);
  const chartHeight = isDeviceTablet
    ? responsiveScreenHeight(25)
    : responsiveScreenHeight(22);
  const initialSpacing = getResponsiveValue(15, 25);
  const endSpacing = getResponsiveValue(15, 25);

  const handlePress = (item) => {
    const gridAmount = item?.gridAmount ?? 0;
    const dgAmount = item?.dgAmount ?? 0;
    const gridUnits = item?.gridUnits ?? 0;
    const dgUnits = item?.dgUnits ?? 0;

    setTooltipContent(
      <View style={styles.tooltipBox}>
        <View style={styles.tooltipRow}>
          <View style={[styles.colorIndicator, { backgroundColor: GRIDCOLOR }]} />
          <Ic_eb width={getResponsiveValue(24, 32)} height={getResponsiveValue(24, 32)} />
          <View style={styles.tooltipTextContainer}>
            <Text style={[styles.tooltipLabel, { fontSize: getResponsiveValue(12, 16) }]}>
              EB
            </Text>
            <Text style={[styles.tooltipValue, { fontSize: getResponsiveValue(15, 19) }]}>
              ₹{gridAmount.toLocaleString()} • {gridUnits} kWh
            </Text>
          </View>
        </View>

        <View style={styles.tooltipRow}>
          <View style={[styles.colorIndicator, { backgroundColor: DGCOLOR }]} />
          <Ic_dg width={getResponsiveValue(24, 32)} height={getResponsiveValue(24, 32)} />
          <View style={styles.tooltipTextContainer}>
            <Text style={[styles.tooltipLabel, { fontSize: getResponsiveValue(12, 16) }]}>
              DG
            </Text>
            <Text style={[styles.tooltipValue, { fontSize: getResponsiveValue(15, 19) }]}>
              ₹{dgAmount.toLocaleString()} • {dgUnits} kWh
            </Text>
          </View>
        </View>
      </View>
    );

    setShowModal(true);
  };

  return (
    <View
      style={[
        styles.main,
        {
          marginTop: 10,
          width: getResponsiveValue('95%', '90%'),
          paddingVertical: getResponsiveValue(16, 24),
          paddingHorizontal: getResponsiveValue(12, 20),
        },
      ]}
    >
      <View style={styles.headerContainer}>
        <Text style={[styles.monthlyText, { fontSize: getResponsiveValue(18, 24) }]}>
          Monthly Consumption
        </Text>

        {/* Legend */}
        <View style={[styles.legendContainer, { gap: getResponsiveValue(20, 30) }]}>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendColor,
                {
                  backgroundColor: GRIDCOLOR,
                  width: getResponsiveValue(12, 16),
                  height: getResponsiveValue(12, 16),
                },
              ]}
            />
            <Text style={[styles.legendText, { fontSize: getResponsiveValue(12, 16) }]}>
              EB
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendColor,
                {
                  backgroundColor: DGCOLOR,
                  width: getResponsiveValue(12, 16),
                  height: getResponsiveValue(12, 16),
                },
              ]}
            />
            <Text style={[styles.legendText, { fontSize: getResponsiveValue(12, 16) }]}>
              DG
            </Text>
          </View>
        </View>
      </View>

      {chartData.length > 0 ? (
        <View style={{ width: '100%', overflow: 'hidden' }}>
          <BarChart
            stackData={chartData}
            barWidth={barWidth}
            height={chartHeight}
            isAnimated
            animationDuration={1000}
            spacing={spacing}
            hideRules
            stackBorderRadius={0}
            onPress={(item) => handlePress(item)}
            yAxisThickness={1}
            xAxisThickness={1}
            yAxisColor={theme.divider}
            xAxisColor={theme.divider}
            noOfSections={6}
            maxValue={roundedMaxValue}
            stepValue={100}
            yAxisTextStyle={[
              styles.yAxisText,
              { fontSize: getResponsiveValue(10, 14) }
            ]}
            xAxisLabelTextStyle={[
              styles.xAxisText,
              { fontSize: getResponsiveValue(10, 14) }
            ]}
            initialSpacing={initialSpacing}
            endSpacing={endSpacing}
            xAxisLabelsVerticalShift={3}
            labelsExtraHeight={5}
          />
        </View>
      ) : (
        <Text style={[styles.noDataText, { fontSize: getResponsiveValue(14, 18) }]}>
          No data available
        </Text>
      )}

      {/* Modal */}
      <Modal
        transparent={true}
        visible={showModal}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Animatable.View
                animation="zoomIn"
                duration={300}
                style={[
                  styles.modalContent,
                  {
                    width: getResponsiveValue('85%', '70%'),
                    maxWidth: getResponsiveValue(400, 600),
                    padding: getResponsiveValue(20, 30),
                  },
                ]}
              >
                {tooltipContent}
                <TouchableOpacity
                  onPress={() => setShowModal(false)}
                  style={[
                    styles.closeButton,
                    {
                      marginTop: getResponsiveValue(16, 24),
                      paddingVertical: getResponsiveValue(10, 14),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalCloseText,
                      { fontSize: getResponsiveValue(16, 20) },
                    ]}
                  >
                    Close
                  </Text>
                </TouchableOpacity>
              </Animatable.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const createStyles = (theme) => StyleSheet.create({
  main: {
    backgroundColor: theme.cardBackground,
    borderRadius: 16,
    alignItems: "center",
    alignSelf: "center",
    elevation: 4,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },

  headerContainer: {
    width: "100%",
    marginBottom: 12,
  },

  monthlyText: {
    fontWeight: "700",
    letterSpacing: 0.5,
    color: '#F97316',
    marginBottom: 10,
    textAlign: "center",
  },

  legendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 4,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  legendColor: {
    borderRadius: 3,
  },

  legendText: {
    color: theme.secondaryText,
    fontWeight: "500",
  },

  yAxisText: {
    color: theme.secondaryText,
  },

  xAxisText: {
    color: theme.secondaryText,
    fontWeight: "500",
  },

  noDataText: {
    color: theme.secondaryText,
    marginVertical: 20,
  },

  tooltipBox: {
    flexDirection: "column",
    gap: 12,
  },

  tooltipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  colorIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },

  tooltipTextContainer: {
    flex: 1,
    marginLeft: 4,
  },

  tooltipLabel: {
    color: theme.secondaryText,
    fontWeight: "600",
    marginBottom: 2,
  },

  tooltipValue: {
    color: theme.primaryText,
    fontWeight: "500",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.overlay,
  },

  modalContent: {
    backgroundColor: theme.modalBackground,
    borderRadius: 16,
    elevation: 10,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },

  closeButton: {
    backgroundColor: '#F97316',
    borderRadius: 8,
    alignItems: "center",
  },

  modalCloseText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default StackBarChart;
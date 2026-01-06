import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, StatusBar, FlatList, Alert, Image, Animated, Platform, PermissionsAndroid } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import StackBarChart from './StackBarChart';
import getEnvVars from '../config/env.js';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import * as Animatable from 'react-native-animatable';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import { useTheme } from '../utils/ThemeContext';

const themeColor = getEnvVars().THEMECOLOR;
const envVars = getEnvVars();
const baseUrl = envVars.API_URL;

// Skeleton Card Component
const SkeletonCard = ({ styles }) => {
  const shimmerAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.statementCard}>
      {/* Header Skeleton */}
      <View style={styles.cardHeader}>
        <Animated.View style={[styles.skeletonMonth, { opacity }]} />
        <Animated.View style={[styles.skeletonButton, { opacity }]} />
      </View>

      {/* Total Amount Skeleton */}
      <View style={styles.totalChargesContainer}>
        <Animated.View style={[styles.skeletonLabel, { opacity }]} />
        <Animated.View style={[styles.skeletonAmount, { opacity }]} />
      </View>

      <View style={styles.divider} />

      {/* Charges Breakdown Skeleton */}
      <View style={styles.chargesSection}>
        <Animated.View style={[styles.skeletonSectionTitle, { opacity }]} />
        {[1, 2, 3, 4].map((_, idx) => (
          <View key={idx} style={styles.chargeRow}>
            <Animated.View style={[styles.skeletonChargeLabel, { opacity }]} />
            <Animated.View style={[styles.skeletonChargeValue, { opacity }]} />
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Power Table Skeleton */}
      <View style={styles.powerSection}>
        <Animated.View style={[styles.skeletonSectionTitle, { opacity }]} />
        <View style={styles.powerTable}>
          <View style={styles.powerTableHeader}>
            {[1, 2, 3, 4].map((_, idx) => (
              <Animated.View key={idx} style={[styles.skeletonTableHeader, { opacity }]} />
            ))}
          </View>
          {[1, 2].map((_, rowIdx) => (
            <View key={rowIdx} style={styles.powerTableRow}>
              {[1, 2, 3, 4].map((_, cellIdx) => (
                <Animated.View key={cellIdx} style={[styles.skeletonTableCell, { opacity }]} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const StatementItem = React.memo(({ item, index, onDownload, styles }) => (
  <Animatable.View
    animation={'fadeInUp'}
    duration={800}
    delay={index * 100}
    style={styles.statementCard}>

    {/* Header Section */}
    <View style={styles.cardHeader}>
      <View>
        <Text style={styles.monthText}>{item.billingMonth}</Text>
      </View>
      <TouchableOpacity
        onPress={() => onDownload(item)}
        style={styles.pdfButton}>
        <Image
          source={require("../Images/pdf_icon.jpg")}
          style={styles.pdfIcon}
        />
        <Text style={styles.pdfText}>Download Pdf</Text>
      </TouchableOpacity>
    </View>

    {/* Total Charges Section */}
    <View style={styles.totalChargesContainer}>
      <Text style={styles.totalLabel}>Total Amount</Text>
      <Text style={styles.totalAmount}>
        ₹{item.gstinvoice
          ? (item.fixedMonthChargesTotal +
            item.unitChargesGridTotal +
            item.electricitySurchargeTotal +
            item.dgFixedMmcTotal +
            item.unitChargesDgTotal +
            item.tdLossTotal +
            item.commomAreaMaintainenceChargesTotal +
            item.waterTotal +
            item.vendingTotal).toFixed(2)
          : (item.totalDgCharges +
            item.totalGridCharges +
            item.TAndDLosses +
            item.fixedMonthCharges +
            item.commomAreaMaintainenceCharges +
            item.waterTotal +
            item.vendingTotal).toFixed(2)}
      </Text>
    </View>

    <View style={styles.divider} />

    {/* Charges Breakdown */}
    <View style={styles.chargesSection}>
      <Text style={styles.sectionTitle}>Charges Breakdown</Text>

      {item.unitChargesGridTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>Grid Charges</Text>
          <Text style={styles.chargeValue}>₹{item.unitChargesGridTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.unitChargesDgTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>DG Charges</Text>
          <Text style={styles.chargeValue}>₹{item.unitChargesDgTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.tdLossTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>T & D Losses</Text>
          <Text style={styles.chargeValue}>₹{item.tdLossTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.fixedMonthChargesTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>Fixed Charges</Text>
          <Text style={styles.chargeValue}>₹{item.fixedMonthChargesTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.waterTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>{item.udfLabel || "Water Charges"}</Text>
          <Text style={styles.chargeValue}>₹{item.waterTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.dgFixedMmcTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>DG Maintenance</Text>
          <Text style={styles.chargeValue}>₹{item.dgFixedMmcTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.vendingTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>Software Vending</Text>
          <Text style={styles.chargeValue}>₹{item.vendingTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.electricitySurchargeTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>Grid Duty Surcharge</Text>
          <Text style={styles.chargeValue}>₹{item.electricitySurchargeTotal.toFixed(2)}</Text>
        </View>
      )}

      {item.commomAreaMaintainenceChargesTotal > 0 && (
        <View style={styles.chargeRow}>
          <Text style={styles.chargeLabel}>Common Area Maintenance</Text>
          <Text style={styles.chargeValue}>₹{item.commomAreaMaintainenceChargesTotal.toFixed(2)}</Text>
        </View>
      )}
    </View>

    <View style={styles.divider} />

    {/* Power Consumption Section */}
    <View style={styles.powerSection}>
      <Text style={styles.sectionTitle}>Power Consumption</Text>

      <View style={styles.powerTable}>
        <View style={styles.powerTableHeader}>
          <Text style={[styles.powerHeaderCell, styles.powerHeaderCellFirst]}>Source</Text>
          <Text style={styles.powerHeaderCell}>Open (kWh)</Text>
          <Text style={styles.powerHeaderCell}>Close (kWh)</Text>
          <Text style={styles.powerHeaderCell}>Consumption</Text>
        </View>

        <View style={styles.powerTableRow}>
          <Text style={[styles.powerCell, styles.powerCellFirst]}>Grid</Text>
          <Text style={styles.powerCell}>{item.lastInvoiceGridReading}</Text>
          <Text style={styles.powerCell}>{item.lastGridReading}</Text>
          <Text style={[styles.powerCell, styles.powerCellBold]}>{item.unitConsumedGrid}</Text>
        </View>

        <View style={[styles.powerTableRow, styles.powerTableRowLast]}>
          <Text style={[styles.powerCell, styles.powerCellFirst]}>DG</Text>
          <Text style={styles.powerCell}>{item.lastInvoiceDgReading}</Text>
          <Text style={styles.powerCell}>{item.lastDgReading}</Text>
          <Text style={[styles.powerCell, styles.powerCellBold]}>{item.unitConsumedDg}</Text>
        </View>
      </View>
    </View>
  </Animatable.View>
));

function Statement({ route, responseData: propResponseData } = {}) {
  const { theme } = useTheme();
  const [isLoading, setLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);

  const responseData = propResponseData || route?.params?.responseData;
  const data = responseData?.entityObject?.invoices || [];


  useEffect(() => {
    setShowSkeleton(true);
    const timer = setTimeout(() => {
      setShowSkeleton(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);


  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const androidVersion = Platform.Version;

      if (androidVersion >= 33) {
        return true;
      }
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission Required',
          message: 'This app needs access to your storage to download PDFs',
          buttonPositive: 'OK',
        }
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Permission error:', err);
      return false;
    }
  };

  const fetchPdf = async invoiceData => {
    try {
      setLoading(true);

      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        setLoading(false);
        Alert.alert(
          'Permission Denied',
          'Storage permission is required to download PDFs. Please enable it in app settings.'
        );
        return;
      }

      const fileName = `${invoiceData.flatNo}_${invoiceData.billingMonth}_${invoiceData.invoiceId}.pdf`;

      const downloadPath = Platform.OS === 'android'
        ? RNFS.DownloadDirectoryPath
        : RNFS.DocumentDirectoryPath;

      const localFile = `${downloadPath}/${fileName}`;

      // console.log('Download path:', localFile);

      const fileExists = await RNFS.exists(localFile);
      if (fileExists) {
        const stat = await RNFS.stat(localFile);
        if (stat.size > 0) {
          setLoading(false);
          await FileViewer.open(localFile, { showOpenWithDialog: false });
          return;
        }
      }

      const apiUrl = `${baseUrl}/userservice/invoicePDF?invoiceId=${invoiceData.invoiceId}`;
      // console.log('API URL:', apiUrl);
      // console.log('Download URL:', apiUrl);
      // console.log('Auth Token Present:', !!responseData.authKey);

      const options = {
        fromUrl: apiUrl,
        toFile: localFile,
        headers: {
          Authorization: `Bearer ${responseData.authKey}`,
        },
      };

      const result = await RNFS.downloadFile(options).promise;

      console.log('Download Result:', result);

      if (result.statusCode === 200) {
        const stat = await RNFS.stat(localFile);
        console.log('File stats:', stat);

        if (stat.size > 0) {
          console.log('File successfully downloaded to:', localFile);
          setLoading(false);

          Alert.alert(
            'Success',
            // `PDF downloaded successfully!\nSaved to: Downloads/${fileName}`,
            'PDF downloaded successfully!\nIn your device',
            [
              {
                text: 'Open PDF',
                onPress: async () => {
                  try {
                    await FileViewer.open(localFile, { showOpenWithDialog: false });
                  } catch (error) {
                    console.error('Error opening file:', error);
                    Alert.alert('Error', 'Could not open file');
                  }
                },
              },
              { text: 'OK', style: 'cancel' },
            ]
          );
        } else {
          setLoading(false);
          Alert.alert('Error', 'Downloaded file is empty.');
        }
      } else {
        setLoading(false);
        Alert.alert('Error', `Failed to download PDF. Status: ${result.statusCode}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      setLoading(false);
      Alert.alert('Error', 'Download Error: ' + (error.message || error));
    }
  };



  const styles = createStyles(theme);

  return (
    <>
      <SafeAreaView style={styles.mainView} edges={['top', 'bottom', 'left', 'right']}>
        <StatusBar backgroundColor={theme.statusBarBackground} barStyle={theme.statusBarStyle} />
        {isLoading ? (
          <View style={styles.loaderView}>
            <ActivityIndicator size="large" color={themeColor} />
          </View>
        ) : showSkeleton ? (
          <View>
            <View style={styles.chartContainer}>
              <View style={styles.skeletonChart} />
            </View>
            <Text style={styles.pageTitle}>Statements</Text>
            {[1, 2, 3].map((_, index) => (
              <SkeletonCard key={index} styles={styles} />
            ))}
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.flatListContainer}
            ListHeaderComponent={
              <View>
                <View style={styles.chartContainer}>
                  {responseData?.entityObject && <StackBarChart userdata={responseData.entityObject} />}
                </View>

                <Animatable.Text
                  animation={'fadeInDown'}
                  duration={1000}
                  style={styles.pageTitle}>
                  Statements
                </Animatable.Text>
              </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <LottieView
                  source={require('../Images/no-data.json')}
                  autoPlay
                  style={styles.lottieAnimation}
                />
                <Text style={styles.emptyText}>No statements available</Text>
              </View>
            }
            renderItem={({ item, index }) => (
              <Animatable.View
                animation={'fadeInUp'}
                duration={800}
                delay={index * 100}
                style={styles.statementCard}
                key={index}>

                {/* Header Section */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.monthText}>{item.billingMonth}</Text>

                  </View>
                  <TouchableOpacity
                    onPress={() => fetchPdf(item)}
                    style={styles.pdfButton}>
                    <Image
                      source={require("../Images/pdf_icon.jpg")}
                      style={styles.pdfIcon}
                    />
                    <Text style={styles.pdfText}>Download Pdf</Text>
                  </TouchableOpacity>
                </View>

                {/* Total Charges Section */}
                <View style={styles.totalChargesContainer}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalAmount}>
                    ₹{item.gstinvoice
                      ? (item.fixedMonthChargesTotal +
                        item.unitChargesGridTotal +
                        item.electricitySurchargeTotal +
                        item.dgFixedMmcTotal +
                        item.unitChargesDgTotal +
                        item.tdLossTotal +
                        item.commomAreaMaintainenceChargesTotal +
                        item.waterTotal +
                        item.vendingTotal).toFixed(2)
                      : (item.totalDgCharges +
                        item.totalGridCharges +
                        item.TAndDLosses +
                        item.fixedMonthCharges +
                        item.commomAreaMaintainenceCharges +
                        item.waterTotal +
                        item.vendingTotal).toFixed(2)}
                  </Text>
                </View>

                <View style={styles.divider} />

                {/* Charges Breakdown */}
                <View style={styles.chargesSection}>
                  <Text style={styles.sectionTitle}>Charges Breakdown</Text>

                  {item.unitChargesGridTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>Grid Charges</Text>
                      <Text style={styles.chargeValue}>₹{item.unitChargesGridTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.unitChargesDgTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>DG Charges</Text>
                      <Text style={styles.chargeValue}>₹{item.unitChargesDgTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.tdLossTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>T & D Losses</Text>
                      <Text style={styles.chargeValue}>₹{item.tdLossTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.fixedMonthChargesTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>Fixed Charges</Text>
                      <Text style={styles.chargeValue}>₹{item.fixedMonthChargesTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.waterTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>{item.udfLabel || "Water Charges"}</Text>
                      <Text style={styles.chargeValue}>₹{item.waterTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.dgFixedMmcTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>DG Maintenance</Text>
                      <Text style={styles.chargeValue}>₹{item.dgFixedMmcTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.vendingTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>Software Vending</Text>
                      <Text style={styles.chargeValue}>₹{item.vendingTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.electricitySurchargeTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>Grid Duty Surcharge</Text>
                      <Text style={styles.chargeValue}>₹{item.electricitySurchargeTotal.toFixed(2)}</Text>
                    </View>
                  )}

                  {item.commomAreaMaintainenceChargesTotal > 0 && (
                    <View style={styles.chargeRow}>
                      <Text style={styles.chargeLabel}>Common Area Maintenance</Text>
                      <Text style={styles.chargeValue}>₹{item.commomAreaMaintainenceChargesTotal.toFixed(2)}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.divider} />

                {/* Power Consumption Section */}
                <View style={styles.powerSection}>
                  <Text style={styles.sectionTitle}>Power Consumption</Text>

                  <View style={styles.powerTable}>
                    <View style={styles.powerTableHeader}>
                      <Text style={[styles.powerHeaderCell, styles.powerHeaderCellFirst]}>Source</Text>
                      <Text style={styles.powerHeaderCell}>Open (kWh)</Text>
                      <Text style={styles.powerHeaderCell}>Close (kWh)</Text>
                      <Text style={styles.powerHeaderCell}>Consumption</Text>
                    </View>

                    <View style={styles.powerTableRow}>
                      <Text style={[styles.powerCell, styles.powerCellFirst]}>Grid</Text>
                      <Text style={styles.powerCell}>{item.lastInvoiceGridReading}</Text>
                      <Text style={styles.powerCell}>{item.lastGridReading}</Text>
                      <Text style={[styles.powerCell, styles.powerCellBold]}>{item.unitConsumedGrid}</Text>
                    </View>

                    <View style={[styles.powerTableRow, styles.powerTableRowLast]}>
                      <Text style={[styles.powerCell, styles.powerCellFirst]}>DG</Text>
                      <Text style={styles.powerCell}>{item.lastInvoiceDgReading}</Text>
                      <Text style={styles.powerCell}>{item.lastDgReading}</Text>
                      <Text style={[styles.powerCell, styles.powerCellBold]}>{item.unitConsumedDg}</Text>
                    </View>
                  </View>
                </View>
              </Animatable.View>
            )}
          />
        )}
      </SafeAreaView >
    </>
  );
}

const createStyles = (theme) => StyleSheet.create({
  mainView: {
    backgroundColor: theme.background,
    flex: 1,
  },
  loaderView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    marginBottom: 8,
    paddingBottom: 8,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pageTitle: {
    color: themeColor,
    fontSize: responsiveFontSize(2.5),
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 8,
    letterSpacing: 0.5,
  },
  flatListContainer: {
    paddingBottom: 60,
  },
  statementCard: {
    backgroundColor: theme.cardBackground,
    borderRadius: 10,
    marginBottom: 16,
    marginHorizontal: 16,
    padding: 10,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  monthText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: themeColor,
    marginBottom: 6,
  },
  invoiceIdText: {
    fontSize: 11,
    color: theme.secondaryText,
  },
  pdfButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 4,
    borderColor: '#ffb74d',
  },
  pdfIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  pdfText: {
    fontSize: 11,
    color: '#f57c00',
    fontWeight: '600',
  },
  totalChargesContainer: {
    backgroundColor: theme.totalAmountbackground,
    padding: 10,
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 12,
    color: theme.totalAmounttext,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.totalAmounttext,
  },
  divider: {
    height: 1,
    backgroundColor: theme.border,
    marginVertical: 8,
  },
  chargesSection: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.primaryText,
    marginBottom: 4,
  },
  chargeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  chargeLabel: {
    fontSize: 10,
    color: theme.secondaryText,
    flex: 1,
  },
  chargeValue: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.primaryText,
  },
  powerSection: {
    marginTop: 0,
  },
  powerTable: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  powerTableHeader: {
    flexDirection: 'row',
    backgroundColor: theme.inputBackground,
    paddingVertical: 6,
  },
  powerHeaderCell: {
    flex: 1,
    fontSize: 11,
    fontWeight: 'bold',
    color: theme.secondaryText,
    textAlign: 'center',
  },
  powerHeaderCellFirst: {
    textAlign: 'left',
    paddingLeft: 12,
  },
  powerTableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.cardBackground,
  },
  powerTableRowLast: {
    backgroundColor: theme.inputBackground,
  },
  powerCell: {
    flex: 1,
    fontSize: 12,
    color: theme.primaryText,
    textAlign: 'center',
  },
  powerCellFirst: {
    textAlign: 'left',
    paddingLeft: 12,
    fontWeight: '600',
  },
  powerCellBold: {
    fontWeight: 'bold',
    color: themeColor,
  },
  emptyContainer: {
    height: responsiveScreenHeight(40),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.cardBackground,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  lottieAnimation: {
    height: responsiveScreenHeight(25),
    width: responsiveScreenWidth(80),
  },
  emptyText: {
    fontSize: 16,
    color: theme.secondaryText,
    marginTop: 16,
  },
  // Skeleton Styles
  skeletonChart: {
    height: 200,
    backgroundColor: theme.border,
    borderRadius: 8,
    marginHorizontal: 16,
  },
  skeletonMonth: {
    width: 120,
    height: 18,
    backgroundColor: theme.border,
    borderRadius: 4,
  },
  skeletonButton: {
    width: 80,
    height: 28,
    backgroundColor: theme.border,
    borderRadius: 6,
  },
  skeletonLabel: {
    width: 80,
    height: 14,
    backgroundColor: theme.border,
    borderRadius: 4,
  },
  skeletonAmount: {
    width: 60,
    height: 16,
    backgroundColor: theme.border,
    borderRadius: 4,
  },
  skeletonSectionTitle: {
    width: 140,
    height: 14,
    backgroundColor: theme.border,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonChargeLabel: {
    width: '60%',
    height: 12,
    backgroundColor: theme.border,
    borderRadius: 4,
  },
  skeletonChargeValue: {
    width: 50,
    height: 12,
    backgroundColor: theme.border,
    borderRadius: 4,
  },
  skeletonTableHeader: {
    flex: 1,
    height: 12,
    backgroundColor: theme.border,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  skeletonTableCell: {
    flex: 1,
    height: 14,
    backgroundColor: theme.border,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});

export default Statement;
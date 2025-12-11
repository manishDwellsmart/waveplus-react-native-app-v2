import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  SafeAreaView,
  FlatList,
  Alert,
  Image,
} from 'react-native';
import LottieView from 'lottie-react-native';
import StackBarChart from './StackBarChart';
import getEnvVars from '../config/env.js';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import * as Animatable from 'react-native-animatable';

const themeColor = getEnvVars().THEMECOLOR;
const THEMECOLOR_SECONDARY = getEnvVars().THEMECOLOR_SECONDARY;
const envVars = getEnvVars();
const baseUrl = envVars.API_URL;

function Statement({ route, responseData: propResponseData } = {}) {
  const [isLoading, setLoading] = useState(false);

  const responseData = propResponseData || route?.params?.responseData;
  const data = responseData?.entityObject?.invoices || [];


  const fetchPdf = async invoiceData => {
    try {
      if (!responseData) {
        Alert.alert('Error', 'Unable to fetch invoice details');
        return;
      }
      const apiUrl = baseUrl + '/userservice/invoicePdf';
      const requestBody = invoiceData.invoiceId;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${responseData.authKey}`,
        },
        body: JSON.stringify(requestBody),
      });
      if (response.status === 200) {
        Alert.alert(
          'PDF Sent',
          `Invoice ID #${invoiceData.invoiceId} for ${invoiceData.billingMonth} has been sent to ${responseData?.entityObject?.customer?.emailId || 'your email'}.`
        );
      } else {
        Alert.alert('Something went wrong')
      }
    } catch (error) {
      Alert.alert('Something went wrong')
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    setLoading(true);
  }, []);

  return (
    <>
      <SafeAreaView style={styles.mainView}>
        <StatusBar backgroundColor="#f8f9fa" barStyle="dark-content" />
        {isLoading ? (
          <View style={styles.loaderView}>
            <ActivityIndicator size="large" color={themeColor} />
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.chartContainer}>
              {responseData?.entityObject && <StackBarChart userdata={responseData.entityObject} />}
            </View>

            <Animatable.Text
              animation={'fadeInDown'}
              duration={1000}
              style={styles.pageTitle}>
              Statements
            </Animatable.Text>

            {data.length > 0 ? (
              <FlatList
                pagingEnabled={false}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.flatListContainer}
                data={data}
                renderItem={(items, index) => (
                  <Animatable.View
                    animation={'fadeInUp'}
                    duration={800}
                    delay={index * 100}
                    style={styles.statementCard}
                    key={index}>

                    {/* Header Section */}
                    <View style={styles.cardHeader}>
                      <View>
                        <Text style={styles.monthText}>{items.item.billingMonth}</Text>
                        {/* <Text style={styles.invoiceIdText}>Invoice #{items.item.invoiceId}</Text> */}
                      </View>
                      <TouchableOpacity
                        onPress={() => fetchPdf(items.item)}
                        style={styles.pdfButton}>
                        <Image
                          source={require("../Images/pdf_icon.jpg")}
                          style={styles.pdfIcon}
                        />
                        <Text style={styles.pdfText}>Download</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Total Charges Section */}
                    <View style={styles.totalChargesContainer}>
                      <Text style={styles.totalLabel}>Total Amount</Text>
                      <Text style={styles.totalAmount}>
                        ₹{items.item.gstinvoice
                          ? (items.item.fixedMonthChargesTotal +
                            items.item.unitChargesGridTotal +
                            items.item.electricitySurchargeTotal +
                            items.item.dgFixedMmcTotal +
                            items.item.unitChargesDgTotal +
                            items.item.tdLossTotal +
                            items.item.commomAreaMaintainenceChargesTotal +
                            items.item.waterTotal +
                            items.item.vendingTotal).toFixed(2)
                          : (items.item.totalDgCharges +
                            items.item.totalGridCharges +
                            items.item.TAndDLosses +
                            items.item.fixedMonthCharges +
                            items.item.commomAreaMaintainenceCharges +
                            items.item.waterTotal +
                            items.item.vendingTotal).toFixed(2)}
                      </Text>
                    </View>

                    <View style={styles.divider} />

                    {/* Charges Breakdown */}
                    <View style={styles.chargesSection}>
                      <Text style={styles.sectionTitle}>Charges Breakdown</Text>

                      {items.item.unitChargesGridTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>Grid Charges</Text>
                          <Text style={styles.chargeValue}>₹{items.item.unitChargesGridTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.unitChargesDgTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>DG Charges</Text>
                          <Text style={styles.chargeValue}>₹{items.item.unitChargesDgTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.tdLossTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>T & D Losses</Text>
                          <Text style={styles.chargeValue}>₹{items.item.tdLossTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.fixedMonthChargesTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>Fixed Charges</Text>
                          <Text style={styles.chargeValue}>₹{items.item.fixedMonthChargesTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.waterTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>{items.item.udfLabel || "Water Charges"}</Text>
                          <Text style={styles.chargeValue}>₹{items.item.waterTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.dgFixedMmcTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>DG Maintenance</Text>
                          <Text style={styles.chargeValue}>₹{items.item.dgFixedMmcTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.vendingTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>Software Vending</Text>
                          <Text style={styles.chargeValue}>₹{items.item.vendingTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.electricitySurchargeTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>Grid Duty Surcharge</Text>
                          <Text style={styles.chargeValue}>₹{items.item.electricitySurchargeTotal.toFixed(2)}</Text>
                        </View>
                      )}

                      {items.item.commomAreaMaintainenceChargesTotal > 0 && (
                        <View style={styles.chargeRow}>
                          <Text style={styles.chargeLabel}>Common Area Maintenance</Text>
                          <Text style={styles.chargeValue}>₹{items.item.commomAreaMaintainenceChargesTotal.toFixed(2)}</Text>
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
                          <Text style={styles.powerCell}>{items.item.lastInvoiceGridReading}</Text>
                          <Text style={styles.powerCell}>{items.item.lastGridReading}</Text>
                          <Text style={[styles.powerCell, styles.powerCellBold]}>{items.item.unitConsumedGrid}</Text>
                        </View>

                        <View style={[styles.powerTableRow, styles.powerTableRowLast]}>
                          <Text style={[styles.powerCell, styles.powerCellFirst]}>DG</Text>
                          <Text style={styles.powerCell}>{items.item.lastInvoiceDgReading}</Text>
                          <Text style={styles.powerCell}>{items.item.lastDgReading}</Text>
                          <Text style={[styles.powerCell, styles.powerCellBold]}>{items.item.unitConsumedDg}</Text>
                        </View>
                      </View>
                    </View>
                  </Animatable.View>
                )}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <LottieView
                  source={require('../Images/no-data.json')}
                  autoPlay
                  style={styles.lottieAnimation}
                />
                <Text style={styles.emptyText}>No statements available</Text>
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  mainView: {
    backgroundColor: '#f8f9fa',
    flex: 1,
    marginBottom: '30'
  },
  loaderView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    marginBottom: 8,
    paddingBottom: 8,
    shadowColor: '#000',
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
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  statementCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 16,
    padding: 10,
    shadowColor: '#000',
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
    color: '#6c757d',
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
    backgroundColor: '#e8f5e9',
    padding: 10,
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 12,
    color: '#2e7d32',
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1b5e20',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 8,
  },
  chargesSection: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#212529',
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
    color: '#495057',
    flex: 1,
  },
  chargeValue: {
    fontSize: 10,
    fontWeight: '600',
    color: '#212529',
  },
  powerSection: {
    marginTop: 0,
  },
  powerTable: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    overflow: 'hidden',
  },
  powerTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 6,
  },
  powerHeaderCell: {
    flex: 1,
    fontSize: 11,
    fontWeight: 'bold',
    color: '#495057',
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
    borderTopColor: '#dee2e6',
    backgroundColor: 'white',
  },
  powerTableRowLast: {
    backgroundColor: '#f8f9fa',
  },
  powerCell: {
    flex: 1,
    fontSize: 12,
    color: '#212529',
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
    backgroundColor: 'white',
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
    color: '#6c757d',
    marginTop: 16,
  },
});

export default Statement;
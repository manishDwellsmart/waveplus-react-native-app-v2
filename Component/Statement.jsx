import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar, FlatList, Alert, Image, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';
import StackBarChart from './StackBarChart';
import getEnvVars from '../config/env.js';
import { responsiveFontSize, responsiveScreenHeight, responsiveScreenWidth } from 'react-native-responsive-dimensions';
import * as Animatable from 'react-native-animatable';
import FileViewer from 'react-native-file-viewer';
import { generatePDF } from 'react-native-html-to-pdf';

const themeColor = getEnvVars().THEMECOLOR;
const THEMECOLOR_SECONDARY = getEnvVars().THEMECOLOR_SECONDARY;
const envVars = getEnvVars();
const baseUrl = envVars.API_URL;

const StatementItem = React.memo(({ item, index, onDownload }) => (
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
        <Text style={styles.pdfText}>Open Pdf</Text>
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
  const [isLoading, setLoading] = useState(false);

  const responseData = propResponseData || route?.params?.responseData;
  const data = responseData?.entityObject?.invoices || [];
  // console.log('Data:', JSON.stringify(responseData, null, 2));


  const fetchPdf = async invoiceData => {
    try {
      setLoading(true);

      const getVal = (val) => val || 0;

      const formatDate = (dateString) => {
        if (!dateString) return '-';


        try {
          let cleanDateString = String(dateString);
          cleanDateString = cleanDateString.replace(/\[.*?\]/g, '').trim();

          const date = new Date(cleanDateString);

          if (isNaN(date.getTime())) {
            console.log('Invalid date:', dateString);
            return '-';
          }

          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const day = date.getDate();
          const month = months[date.getMonth()];
          const year = date.getFullYear();

          return `${month}-${day < 10 ? '0' + day : day}-${year}`;
        } catch (error) {
          console.error('Date parsing error:', dateString, error);
          return '-';
        }
      };

      const formatMonthYear = (dateString) => {
        if (!dateString) return '-';

        try {
          let cleanDateString = String(dateString);
          cleanDateString = cleanDateString.replace(/\[.*?\]/g, '').trim();

          const date = new Date(cleanDateString);

          if (isNaN(date.getTime())) {
            console.log('Invalid date:', dateString);
            return '-';
          }

          const months = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
          const month = months[date.getMonth()];
          const year = date.getFullYear();

          return `${month}-${year}`;
        } catch (error) {
          console.error('Date parsing error:', dateString, error);
          return '-';
        }
      };

      const electricityCharges = invoiceData.gstinvoice
        ? (getVal(invoiceData.fixedMonthChargesTotal) +
          getVal(invoiceData.unitChargesGridTotal) +
          getVal(invoiceData.electricitySurchargeTotal) +
          getVal(invoiceData.dgFixedMmcTotal) +
          getVal(invoiceData.unitChargesDgTotal) +
          getVal(invoiceData.tdLossTotal))
        : (getVal(invoiceData.totalDgCharges) +
          getVal(invoiceData.totalGridCharges) +
          getVal(invoiceData.TAndDLosses) +
          getVal(invoiceData.fixedMonthCharges));


      const currentBillAmount = invoiceData.gstinvoice
        ? (electricityCharges +
          getVal(invoiceData.commomAreaMaintainenceChargesTotal) +
          getVal(invoiceData.waterTotal) +
          getVal(invoiceData.vendingTotal))
        : (electricityCharges +
          getVal(invoiceData.commomAreaMaintainenceCharges) +
          getVal(invoiceData.waterTotal) +
          getVal(invoiceData.vendingTotal));

      const totalAmount = (getVal(invoiceData.lastAccountBalance) -
        currentBillAmount -
        getVal(invoiceData.interestAmount) -
        getVal(invoiceData.monthDebits) +
        getVal(invoiceData.monthCredits) +
        getVal(invoiceData.monthRecharge)).toFixed(2);

      const meterNumber = responseData?.entityObject?.meterId || invoiceData?.meterNumber || invoiceData?.meterId || '-';
      const prevReadDate = formatDate(invoiceData.lastInvDate || invoiceData.startDate || invoiceData.billFrom);
      const presentReadDate = formatDate(invoiceData.invoiceDte || invoiceData.endDate || invoiceData.billTo);
      const accountedUpto = invoiceData.accountedUpto ? formatDate(invoiceData.accountedUpto) : (invoiceData.billingMonth || '-');
      const reportingDate = formatDate(new Date());

      const customer = responseData?.entityObject?.customer || {};
      const communityName = customer.siteName;
      const customerName = customer.customerName || customer.username;
      const flatNo = customer.flatNo;
      const area = customer.flatArea;

      const imagePath = Image.resolveAssetSource(require('../Images/dwellsmart.png')).uri;
      const htmlContent = `
         <!DOCTYPE html>
         <html>
         <head>
           <style>
             body { font-family: 'Helvetica', sans-serif; color: #000; padding: 30px; font-size: 12px; }
             .header-container { display: flex; justify-content: space-between; margin-bottom: 20px; }
             .header-left { width: 50%; }
             .header-right { width: 45%; }
             
             .company-title { font-size: 18px; font-weight: bold; font-style: italic; margin-bottom: 5px; }
             .issued-by { font-size: 14px; font-weight: bold; margin-bottom: 15px; }
             .address-box { margin-bottom: 10px; }
             .address-line { margin-bottom: 2px; }
             
             .logo-placeholder { 
                 width: 80px; 
                 height: 80px; 
                 background-color: #f0f0f0; 
                 display: flex; 
                 align-items: center; 
                 justify-content: center; 
                 margin-bottom: 10px;
                 float: right;
             }
 
             .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; clear: both; }
             .info-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
             .info-label { font-weight: bold; }
             
             .section-header { 
                 background-color: #f0f0f0; 
                 font-weight: bold; 
                 text-align: center; 
                 padding: 5px; 
                 border: 1px solid #ccc;
                 margin-top: 15px;
             }
             
             table { width: 100%; border-collapse: collapse; margin-top: 0; }
             th, td { border: 1px solid #ccc; padding: 5px; text-align: left; }
             .text-right { text-align: right; }
             .text-center { text-align: center; }
             
             .summary-table td { padding: 4px 8px; }
             
             .footer { margin-top: 30px; font-size: 10px; text-align: center; border-top: 1px solid #eee; padding-top: 10px; }
             .powered-by { font-size: 20px; color: #888; margin-top: 40px; }
             .website-link { font-size: 15px; color: #0066cc; text-decoration: none; }
           </style>
         </head>
         <body>
         
           <div class="header-container">
             <div class="header-left">
               <div class="company-title">Statement For<br>Electricity & Other Charges</div>
               <div class="issued-by">Issued by ${communityName}</div>
               
               <div class="address-box">
                 <div class="address-line"><strong>${customerName}</strong></div>
                 <div class="address-line">${flatNo} (${area} sqft)</div>
                 <div class="address-line">${communityName}</div>
               </div>
               
               <div style="font-size: 10px;">
                 Email: ${invoiceData.emailId}<br>
                 Ph: ${invoiceData.phoneNumber}
               </div>
             </div>
             
             <div class="header-right">
                 <!-- <div class="logo-placeholder">Logo</div> -->
                 <div style="clear: both;"></div>
                 <div class="info-row">
                     <span class="info-label">Invoice Number</span>
                     <span>${invoiceData.invoiceId || '-'}</span>
                 </div>
                 <div class="info-row">
                     <span class="info-label">Billing Month</span>
                     <span>${invoiceData.billingMonth || '-'}</span>
                 </div>
                  <div class="info-row">
                     <span class="info-label">Accounted Upto</span>
                     <span>${accountedUpto}</span> 
                 </div>
                 <div class="info-row">
                     <span class="info-label">Reporting Date</span>
                     <span>${reportingDate}</span>
                 </div>
                 <div class="info-row">
                     <span class="info-label">Meter Number</span>
                     <span>${meterNumber}</span>
                 </div>
                 <div class="info-row">
                     <span class="info-label">Previous Reading Date</span>
                     <span>${prevReadDate}</span>
                 </div>
                 <div class="info-row">
                     <span class="info-label">Present Reading Date</span>
                     <span>${presentReadDate}</span>
                 </div>
             </div>
           </div>
 
           <!-- Meter Reading Details -->
           <div class="section-header">Meter Reading Details</div>
           <table>
             <tr>
               <th>Energy Source</th>
               <th>Previous Reading</th>
               <th>Present Reading</th>
               <th>Units Consumed</th>
             </tr>
             <tr>
               <td>Grid (30.0 K)</td>
               <td>${invoiceData.lastInvoiceGridReading}</td>
               <td>${invoiceData.lastGridReading}</td>
               <td>${invoiceData.unitConsumedGrid}</td>
             </tr>
             <tr>
               <td>DG (30.0 K)</td>
               <td>${invoiceData.lastInvoiceDgReading}</td>
               <td>${invoiceData.lastDgReading}</td>
               <td>${invoiceData.unitConsumedDg}</td>
             </tr>
           </table>
 
 
           <!-- Electricity Charge Details -->
           <div class="section-header">Electricity Charge Details</div>
           <table>
             <tr>
               <th>Item</th>
               <th class="text-right">Chargeable Amount</th>
             </tr>
             <tr>
                 <td>Fixed Charges</td>
                 <td class="text-right">${(invoiceData.fixedMonthChargesTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>Grid Unit charges</td>
                 <td class="text-right">${(invoiceData.unitChargesGridTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>Electricity Duty Surcharge</td>
                 <td class="text-right">${(invoiceData.electricitySurchargeTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>DG Maintenance (Fixed Charges)</td>
                 <td class="text-right">${(invoiceData.dgFixedMmcTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>DG Charges(Unit Charges)</td>
                 <td class="text-right">${(invoiceData.unitChargesDgTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>Transmission & Distribution Losses</td>
                 <td class="text-right">${(invoiceData.tdLossTotal || 0).toFixed(2)}</td>
             </tr>
           </table>
 
           <!-- Summary -->
           <div class="section-header">Summary</div>
           <table class="summary-table">
             <tr>
               <td>Previous Balance</td>
               <td class="text-right">${(invoiceData.lastAccountBalance || 0).toFixed(2)}</td> 
             </tr>
             <tr>
               <td>Electricity Charges</td>
               <td class="text-right">${electricityCharges.toFixed(2)}</td>
             </tr>
             <tr>
                 <td>Common Area Maintenance Charges</td>
                 <td class="text-right">${(invoiceData.commomAreaMaintainenceChargesTotal || invoiceData.commomAreaMaintainenceCharges || 0).toFixed(2)}</td>
             </tr>
             <tr>
                 <td>Water</td>
                 <td class="text-right">${(invoiceData.waterTotal || 0).toFixed(2)}</td>
             </tr>
             <tr>
               <td>Interest</td>
               <td class="text-right">${(invoiceData.interestAmount || 0).toFixed(2)}</td>
             </tr>
             <tr>
               <td>Debits</td>
               <td class="text-right">${(invoiceData.monthDebits || 0).toFixed(2)}</td>
             </tr>
             <tr>
               <td>Credits</td>
               <td class="text-right">${(invoiceData.monthCredits || 0).toFixed(2)}</td>
             </tr>
             <tr>
               <td>Month Recharges</td>
               <td class="text-right">${(invoiceData.monthRecharge || 0).toFixed(2)}</td>
             </tr>
             <tr style="font-weight: bold;">
               <td>Balance Amount</td>
               <td class="text-right">${totalAmount}</td>
             </tr>
           </table>
 
         <div class="footer">
           <div class="powered-by">
              Powered by DwellSMART Private Limited<br/>
              <img src="${imagePath}" style="width: 200px; vertical-align: middle; margin: 5px 0;" />
           </div>
            <div style="font-size: 18px; color: #0066cc;">
               <a href="https://www.dwellsmart.co.in" class="website-link" style="text-decoration: none; color: #0066cc;">www.dwellsmart.co.in</a>
            </div>
         </div>
 
       </body>
       </html>
      `;

      const options = {
        html: htmlContent,
        fileName: `${flatNo}_${invoiceData.billingMonth}_invoice.pdf`,
      };

      const file = await generatePDF(options);

      console.log('PDF Generated:', file.filePath);

      setTimeout(() => {
        setLoading(false);
        FileViewer.open(file.filePath)
          .then(() => {
            console.log('Success');
          })
          .catch(error => {
            console.log(error);
            Alert.alert('Error', 'No app associated with this file type');
          });
      }, 500);

    } catch (error) {
      setLoading(false);
      console.error('PDF Generation Error:', error);
      Alert.alert('Error', error.message || 'Failed to generate PDF');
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
      <SafeAreaView style={styles.mainView} edges={['bottom', 'left', 'right']}>
        <StatusBar backgroundColor="#f8f9fa" barStyle="dark-content" />
        {isLoading ? (
          <View style={styles.loaderView}>
            <ActivityIndicator size="large" color={themeColor} />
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
                    {/* <Text style={styles.invoiceIdText}>Invoice #{item.invoiceId}</Text> */}
                  </View>
                  <TouchableOpacity
                    onPress={() => fetchPdf(item)}
                    style={styles.pdfButton}>
                    <Image
                      source={require("../Images/pdf_icon.jpg")}
                      style={styles.pdfIcon}
                    />
                    <Text style={styles.pdfText}>Open Pdf</Text>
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
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  mainView: {
    backgroundColor: '#f8f9fa',
    flex: 1,
    // marginBottom: '30'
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
    paddingBottom: 110,
  },
  statementCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 16,
    marginHorizontal: 16,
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
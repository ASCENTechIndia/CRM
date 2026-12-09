// components/pdf/ComplaintRejectPDF.jsx
import React from "react";
import moment from "moment";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,Image,
} from "@react-pdf/renderer";

// Optional: Register Marathi font if needed
Font.register({
  family: "NotoSansDevanagari",
  fonts: [
    {
      src: `${window.location.origin}/fonts/NotoSansDevanagari-Regular.ttf`,
      fontWeight: "normal",
    },
    {
      src: `${window.location.origin}/fonts/NotoSansDevanagari-Bold.ttf`,
      fontWeight: "bold",
    },
  ],
});


const styles = StyleSheet.create({
  page: {
    fontSize: 9,
    padding: 20,
    fontFamily: "NotoSansDevanagari",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 10,
  },
  headerTextContainer: {
    flexDirection: "column",
    justifyContent: "center",
    flex: 1,
  },
  municipalText: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  title: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 5,
  },
  dateRange: {
    fontSize: 10,
    textAlign: "center",
    marginBottom: 10,
  },
  dateSection: {
    fontSize: 10,
    textAlign: "right",
  },
  table: {
    display: "table",
    width: "auto",
    border: "1pt solid black",
    borderCollapse: "collapse",
  },
  row: {
    flexDirection: "row",
    borderBottom: "1pt solid black",
  },
  header: {
    fontWeight: "bold",
    // backgroundColor: "#eeeeee",
  },

  // 👇 Custom widths for each cell based on content
  cell1: { width: 30, padding: 2, borderRight: "1pt solid black" }, // अ.क्र.
  cell2: { width: 80, padding: 2, borderRight: "1pt solid black" }, // तक्रार क्र.
  cell3: { width: 100, padding: 2, borderRight: "1pt solid black" }, // नाव
  cell4: { width: 80, padding: 2, borderRight: "1pt solid black" }, // मोबाईल नंबर
  cell5: { width: 100, padding: 2, borderRight: "1pt solid black" }, // तक्रार दिनांक
  cell6: { width: 120, padding: 2, borderRight: "1pt solid black" }, // तपशील
  cell7: { width: 90, padding: 2, borderRight: "1pt solid black" }, // तक्रार प्रकार
  cell8: { width: 90, padding: 2, borderRight: "1pt solid black" }, // विभाग
  cell9: { width: 90, padding: 2, borderRight: "1pt solid black" }, // स्थिती
  cell10: { width: 100, padding: 2, borderRight: "1pt solid black" }, // नकार दिनांक
  cell11: { width: 80, padding: 2, borderRight: "1pt solid black" }, // नकार
  cell12: { width: 120, padding: 2, borderRight: "1pt solid black" }, // कारण
});


const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};


const ComplaintRejectPDF = ({ data ,logo,municipalText,fromDate,toDate}) => {
  const headers = [
  "अ.क्र.",
  "तक्रार क्र.",
  "नाव",
  "मोबाईल नंबर",
  "तक्रार दिनांक",
  "तपशील",
  "तक्रार प्रकार",
  "विभाग",
  "तक्रार स्थिती",
  "नकार दिनांक",
  "नकार",
  "कारण",
];


  return (
    <Document>
      <Page size="A4" style={styles.page} orientation="landscape">
       <View style={styles.headerRow}>
  {logo && <Image src={logo} style={styles.logo} />}
 <View style={styles.headerTextContainer}>
    <Text style={styles.municipalText}>{municipalText}  </Text>
    <Text style={styles.title}>तक्रार नकार अहवाल</Text>
    <Text style={styles.dateRange}>
      दिनांकापासून {moment(fromDate).format("DD/MM/YYYY")} ते दिनांकापर्यंत {moment(toDate).format("DD/MM/YYYY")}
    </Text>
  </View>  <View style={styles.dateSection}>
    <Text>दिनांक : {moment().format("DD/MM/YYYY")}</Text>
    <Text>वेळ : {moment().format("hh:mm:ss A")}</Text>
    <Text>पृष्ठ : 1</Text>
  </View>
</View>


        <View style={styles.table}>
          {/* Header Row */}
         <View style={[styles.row, styles.header]}>
  <Text style={styles.cell1}>अ.क्र.</Text>
  <Text style={styles.cell6}>तक्रार क्र.</Text>
  <Text style={styles.cell3}>नाव</Text>
  <Text style={styles.cell4}>मोबाईल नंबर</Text>
  <Text style={styles.cell5}>तक्रार दिनांक</Text>
  <Text style={styles.cell2}>तपशील</Text>
  <Text style={styles.cell7}>तक्रार प्रकार</Text>
  <Text style={styles.cell8}>विभाग</Text>
  <Text style={styles.cell9}>तक्रार स्थिती</Text>
  <Text style={styles.cell10}>नकार दिनांक</Text>
  <Text style={styles.cell11}>नकार</Text>
  <Text style={styles.cell12}>कारण</Text>
</View>


          {/* Data Rows */}
         {data.map((row, index) => (
  <View style={styles.row} key={index}>
    <Text style={styles.cell1}>{index + 1}</Text>
    <Text style={styles.cell6}>{row.CMPNO}</Text>
    <Text style={styles.cell3}>{row.CUSTNM}</Text>
    <Text style={styles.cell4}>{row.CUSTNO}</Text>
    <Text style={styles.cell5}>{row.REGDT}</Text>
    <Text style={styles.cell2}>{row.CMPDESC}</Text>
    <Text style={styles.cell7}>{row.CMPTYPE}</Text>
    <Text style={styles.cell8}>{row.DEPTNM}</Text>
    <Text style={styles.cell9}>{row.CMPSTATUS}</Text>
    <Text style={styles.cell10}>{row.CHECKDATE}</Text>
    <Text style={styles.cell11}>{row.CHECKEDSTATUS}</Text>
    <Text style={styles.cell12}>{row.CHECREJECTREASON}</Text>
  </View>
))}

        </View>
      </Page>
    </Document>
  );
};

export default ComplaintRejectPDF;

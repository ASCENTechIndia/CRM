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
cell1: { width: 30, padding: 2, borderRightWidth: 1, borderColor: "#000",  },
cellName: { width: 90, padding: 2, borderRightWidth: 1, borderColor: "#000" },
cellPhone: { width: 75, padding: 2, borderRightWidth: 1, borderColor: "#000" },
cellDate: { width: 65, padding: 2, borderRightWidth: 1, borderColor: "#000" },
cellDesc: {
  width: 250,
  padding: 2,
  borderRightWidth: 1,
  borderColor: "#000",
  flexWrap: "wrap",          // ✅ Enables wrapping
  wordBreak: "break-word",   // ✅ Break long words (for React PDF)
  overflow: "hidden",        // ✅ Prevent overflow
  display: "flex",           // ✅ Needed to wrap text properly
  flexDirection: "row",      // ✅ Required by flex layout
},
cellDept: { width: 120, padding: 2, borderRightWidth: 1, borderColor: "#000" },
cellStatus: { width: 90, padding: 2 }, // No border needed here as it's last

});


const ComplaintSearchTable = ({ data, logo, municipalText,fromDate,toDate }) => {
   return (
      <Document>
        <Page size="A4" style={styles.page} orientation="landscape">
         <View style={styles.headerRow}>
    {/* {logo && <Image src={logo} style={styles.logo} />} */}
   <View style={styles.headerTextContainer}>
      <Text style={styles.municipalText}>{municipalText}  </Text>
      <Text style={styles.title}>तक्रार अहवाल</Text>
      <Text style={styles.dateRange}>
        दिनांकापासून {moment(fromDate).format("DD/MM/YYYY")} ते दिनांकापर्यंत {moment(toDate).format("DD/MM/YYYY")}
      </Text>
    </View>  <View style={styles.dateSection}>
      <Text>दिनांक : {moment().format("DD/MM/YYYY")}</Text>
      <Text>वेळ : {moment().format("hh:mm:ss A")}</Text>
     <Text
  style={{ fontSize: 10 }}
  render={({ pageNumber, totalPages }) => `पृष्ठ : ${pageNumber} / ${totalPages}`}
/>

    </View>
  </View>
  
  <View style={styles.table}>
  {/* Header Row */}
  <View style={[styles.row, styles.header]}>
    <Text style={styles.cell1}>अ.क्र.</Text>
    <Text style={styles.cellName}>नाव</Text>
    <Text style={styles.cellPhone}>मोबाईल नंबर</Text>
    <Text style={styles.cellDate}>तक्रार दिनांक</Text>
    <Text style={styles.cellDesc}>वर्णन</Text>
    <Text style={styles.cellDept}>विभाग</Text>
    <Text style={styles.cellStatus}>तक्रार स्थिती</Text>
  </View>

  {/* Data Rows */}
  {data.map((row, index) => (
    <View style={styles.row} key={index}>
      <Text style={styles.cell1}>{index + 1}</Text>
      <Text style={styles.cellName}>{row.name}</Text>
      <Text style={styles.cellPhone}>{row.phoneno}</Text>
      <Text style={styles.cellDate}>{row.cdate}</Text>
      <Text style={styles.cellDesc}>{row.description}</Text>
      <Text style={styles.cellDept}>{row.dept}</Text>
      <Text style={styles.cellStatus}>{row.status}</Text>
    </View>
  ))}
</View>

        </Page>
      </Document>
    );

};

export default ComplaintSearchTable;

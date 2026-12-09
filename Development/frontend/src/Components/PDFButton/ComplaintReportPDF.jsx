import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

// Register Marathi font
Font.register({
  family: "MarathiFont",
  fonts: [
    {
      src: `${window.location.origin}/fonts/NotoSansDevanagari-Bold.ttf`,
      fontWeight: "bold",
    },
  ],
});

// Define headers
const headers = [
  "Serial No.",
  "Complaint No.",
  "Complaint Date",
  "Complaint Time",
  "Name",
  "Phone No.",
  "Address",
  "Description",
  "Department",
  "Type",
  "SubType",
  "Status",
  "Attain Date",
  "Attain Time",
  "Remark",
  "Ward",
];

// Define styles
const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 7,
    fontFamily: "MarathiFont",
  },
 headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  logoWrapper: {
    width: "20%", // left and right columns
    alignItems: "flex-start",
  },
  centerTextWrapper: {
    width: "60%", // center column
    alignItems: "center",
  },
  logo: {
    width: 50,
    height: 30,
  },
  municipalityText: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  title: {
    fontSize: 10,
    marginBottom: 10,
    textAlign: "left",
  },
  row: {
    flexDirection: "row",
    border: "1 solid black",
    padding: 2,
  },
  colSerial: { flex: 0.8, fontSize: 8, padding: 2, border: '1pt solid black' },
  colCNo: { flex: 2.2, fontSize: 8, padding: 2, border: '1pt solid black' }, // wider
   colpNo: { flex: 1.2, fontSize: 8, padding: 2, border: '1pt solid black' }, // wider
  col: { flex: 1, fontSize: 8, padding: 2, border: '1pt solid black' }, // default
  header: {
    fontWeight: "bold",
    backgroundColor: "#eee",
  },
     
});


const ComplaintTablePDF = ({ data, logo, municipalText }) => (
  <Document>
    <Page size="A4" style={styles.page} orientation="landscape">
      {/* Logo + Municipality Text */}
   <View style={styles.headerRow}>
  <View style={styles.logoWrapper}>
    {logo && <Image src={logo} style={styles.logo} />}
  </View>
  <View style={styles.centerTextWrapper}>
    <Text style={styles.municipalityText}>{municipalText}   </Text>
  </View>
  <View style={styles.logoWrapper} /> {/* Empty column for balance */}
</View>

  {/* <Text style={styles.title}>Complaint Report</Text> */}
      {/* Table Header */}
     <View style={[styles.row, styles.header]}>
  <Text style={styles.colSerial}>Serial No.</Text>
  <Text style={styles.colCNo}>Complaint No.</Text>
  <Text style={styles.col}>Complaint Date</Text>
  <Text style={styles.col}>Complaint Time</Text>
  <Text style={styles.col}>Name</Text>
  <Text style={styles.colpNo}>Phone No.</Text>
  <Text style={styles.col}>Address</Text>
  <Text style={styles.col}>Description</Text>
  <Text style={styles.col}>Department</Text>
  <Text style={styles.col}>Type</Text>
  <Text style={styles.col}>SubType</Text>
  <Text style={styles.col}>Status</Text>
  <Text style={styles.col}>Attain Date</Text>
  <Text style={styles.col}>Attain Time</Text>
  <Text style={styles.col}>Remark</Text>
  <Text style={styles.col}>Ward</Text>
</View>


      {/* Table Data */}
      {data.map((row, index) => (
      <View style={styles.row} key={index}>
  <Text style={styles.colSerial}>{row.serialno}</Text>
  <Text style={styles.colCNo}>{row.cNo}</Text>
  <Text style={styles.col}>{row.cdate}</Text>
  <Text style={styles.col}>{row.ctime}</Text>
  <Text style={styles.col}>{row.name}</Text>
  <Text style={styles.colpNo}>{row.phoneno}</Text>
  <Text style={styles.col}>{row.address}</Text>
  <Text style={styles.col}>{row.description}</Text>
  <Text style={styles.col}>{row.dept}</Text>
  <Text style={styles.col}>{row.type}</Text>
  <Text style={styles.col}>{row.subtype}</Text>
  <Text style={styles.col}>{row.status}</Text>
  <Text style={styles.col}>{row.adate}</Text>
  <Text style={styles.col}>{row.atime}</Text>
  <Text style={styles.col}>{row.remark}</Text>
  <Text style={styles.col}>{row.ward}</Text>
</View>

      ))}
    </Page>
  </Document>
);

export default ComplaintTablePDF;

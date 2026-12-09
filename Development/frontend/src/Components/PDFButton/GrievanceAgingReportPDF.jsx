import React from "react";
import { Page, Text, View, Document, StyleSheet } from "@react-pdf/renderer";
import moment from "moment";

// 📄 Styles
const styles = StyleSheet.create({
  page: {
    fontSize: 9,
    padding: 20,
    fontFamily: "NotoSansDevanagari",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerTextContainer: {
    flexDirection: "column",
    alignItems: "center",
    flexGrow: 1,
  },
  municipalText: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  title: {
    fontSize: 11,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 2,
  },
  dateRange: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 3,
  },
  dateSection: {
    fontSize: 9,
    textAlign: "right",
  },
  table: {
    display: "table",
    width: "100%",
    border: "1px solid black",
    borderCollapse: "collapse",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableCell: {
    border: "1px solid black",
    padding: 3,
    textAlign: "center",
    fontSize: 9,
  },
  headerCell: {
    fontWeight: "bold",
    backgroundColor: "#e7f0f4",
  },
});

// 📄 PDF Component
const GrievanceAgingReportPDF = ({
  data = [],
  totals = {},
  logo,
  municipalText,
  fromDate,
  toDate,
}) => {
  return (
    <Document>
      <Page size="A4"  style={styles.page}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.municipalText}>{municipalText}</Text>
            <Text style={styles.title}>Grievance Pendency Aging Report</Text>
            <Text style={styles.dateRange}>
              दिनांकापासून {moment(fromDate).format("DD-MM-YYYY")} ते दिनांकापर्यंत {moment(toDate).format("DD-MM-YYYY")}
            </Text>
          </View>
        </View>

        {/* Table */}
        <View style={styles.table}>
          {/* Header Row 1 */}
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, styles.headerCell, { width: 30 }]}>अ.क्र.</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 120 }]}>Department</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 80 }]}>Grievance complaint Received</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 80 }]}>Grievance complaint Closed</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 80 }]}>Grievance complaint in process</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 300 }]}>Grievance Pending</Text>
          </View>

          {/* Header Row 2 (Sub-columns under "Grievance Pending") */}
          <View style={styles.tableRow}>
            {[30, 120, 80, 80, 80].map((w, i) => (
              <Text key={i} style={[styles.tableCell, { width: w }]} />
            ))}
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>0–7</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>8–14</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>15–21</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>21+</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>Total</Text>
          </View>

          {/* Data Rows */}
          {data.map((row, index) => (
            <View style={styles.tableRow} key={index}>
              <Text style={[styles.tableCell, { width: 30 }]}>{row.srNo}</Text>
              <Text style={[styles.tableCell, { width: 120 }]}>{row.department}</Text>
              <Text style={[styles.tableCell, { width: 80 }]}>{row.received}</Text>
              <Text style={[styles.tableCell, { width: 80 }]}>{row.closed}</Text>
              <Text style={[styles.tableCell, { width: 80 }]}>{row.inProcess}</Text>
              <Text style={[styles.tableCell, { width: 60 }]}>{row.pending_0_7}</Text>
              <Text style={[styles.tableCell, { width: 60 }]}>{row.pending_8_14}</Text>
              <Text style={[styles.tableCell, { width: 60 }]}>{row.pending_15_21}</Text>
              <Text style={[styles.tableCell, { width: 60 }]}>{row.pending_21plus}</Text>
              <Text style={[styles.tableCell, { width: 60 }]}>{row.pending_total}</Text>
            </View>
          ))}

          {/* Totals Row */}
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, { width: 30 }]} />
            <Text style={[styles.tableCell, { width: 120 }]} />
            <Text style={[styles.tableCell, { width: 80 }]} />
            <Text style={[styles.tableCell, { width: 80 }]} />
            <Text style={[styles.tableCell, styles.headerCell, { width: 80 }]}>Total Pendency</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>{totals.pending_0_7}</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>{totals.pending_8_14}</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>{totals.pending_15_21}</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>{totals.pending_21plus}</Text>
            <Text style={[styles.tableCell, styles.headerCell, { width: 60 }]}>{totals.pending_total}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default GrievanceAgingReportPDF;

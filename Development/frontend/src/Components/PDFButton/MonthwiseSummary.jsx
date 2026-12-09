import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { Image } from "@react-pdf/renderer";
import { Font } from "@react-pdf/renderer";

Font.register({
  family: "NotoSansDevanagari",
  fonts: [
    {
      src: "/fonts/NotoSansDevanagari-Regular.ttf",
      fontWeight: "normal",
    },
    {
      src: "/fonts/NotoSansDevanagari-Bold.ttf",
      fontWeight: "bold",
    },
  ],
});

const monthNames = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const styles = StyleSheet.create({
  page: { padding: 10, fontFamily: "NotoSansDevanagari" },
  heading: {
    fontSize: 14,
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 5,
  },
  table: { display: "table", width: "100%", border: "1 solid black" },
  row: {
    flexDirection: "row",
    width: "100%",
  },
  headerCell: {
    fontSize: 8,
    fontWeight: "bold",
    borderRight: "1 solid black",
    borderBottom: "1 solid black",
    textAlign: "center",
    padding: 2,
    flexGrow: 1,
  },
  cell: {
    fontSize: 8,
    borderRight: "1 solid black",
    borderBottom: "1 solid black",
    textAlign: "left",
    padding: 2,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
  },
  // Increased width for first column (was flex: 3, now flex: 4)
  deptCell: { flex: 6 },
  totalCell: { flex: 2 },
  dayCell: { flex: 1 },
  bold: {
    fontWeight: "bold",
  },
  dates: {
    textAlign: "center",
    fontSize: "12px",
    marginBottom: 10,
  },
  tableCol: {
    flex: 1,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#000",
    padding: 4,
  },
  corpName: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "NotoSansDevanagari",
    width: "100%",
  },
});

const getMonthYearTitle = (data) => {
  if (!data?.length) return "Datewise Complaint Summary";
  const { COMPMONTH, COMPYEAR } = data[0];
  return `Datewise Complaint Summary for the Month ${monthNames[COMPMONTH]}, ${COMPYEAR}`;
};

const MonthlySummaryPDF = ({
  data,
  corporationName,
  corporationLogo,
  fromDate = "",
  toDate = "",
}) => {
  if (!data?.length) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>No data available for the selected period.</Text>
        </Page>
      </Document>
    );
  }

  const dayCount = data[0].counts.length;
  const grandTotals = Array(dayCount).fill(0);
  let grandTotalSum = 0;

  data.forEach((dept) => {
    dept.counts.forEach((val, idx) => {
      grandTotals[idx] += val;
    });
  });
  grandTotalSum = grandTotals.reduce((sum, val) => sum + val, 0);

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View>
          {/* Logo Row */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {corporationLogo ? (
              <Image src={corporationLogo} style={{ width: 50, height: 50 }} />
            ) : (
              <Text></Text>
            )}
          </View>

          {/* Corporation Name Centered Below */}
          <View
            style={{
              marginTop: 5,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={styles.corpName}>{corporationName}</Text>
          </View>
        </View>
        <Text style={styles.heading}>{getMonthYearTitle(data)}</Text>
        {fromDate && toDate && (
          <Text style={styles.dates}>{fromDate + " - " + toDate}</Text>
        )}

        <View style={styles.table}>
          {/* Header Row */}
          <View style={styles.row}>
            <Text style={[styles.headerCell, styles.deptCell]}>Department</Text>
            <Text style={[styles.headerCell, styles.totalCell]}>Total</Text>
            {data[0].days.map((day) => (
              <Text key={day} style={[styles.headerCell, styles.dayCell]}>
                {day}
              </Text>
            ))}
          </View>

          {/* Department Rows + Department Total */}
          {data.map((dept, index) => {
            const deptTotal = dept.counts.reduce((sum, val) => sum + val, 0);
            return (
              <React.Fragment key={index}>
                {/* Department Data Row */}
                <View style={styles.row}>
                  <Text style={[styles.cell, styles.deptCell]}>
                    {" "}
                    {`${dept.department}\n${dept.COMPLSUBTYPE_SUBTUPE}`}
                  </Text>
                  <Text style={[styles.cell, styles.totalCell]}>
                    {deptTotal}
                  </Text>
                  {dept.counts.map((val, idx) => (
                    <Text key={idx} style={[styles.cell, styles.dayCell]}>
                      {val}
                    </Text>
                  ))}
                </View>

                {/* Department Total Row */}
                <View style={styles.row}>
                  <Text style={[styles.cell, styles.deptCell, styles.bold]}>
                    Total
                  </Text>
                  <Text style={[styles.cell, styles.totalCell, styles.bold]}>
                    {deptTotal}
                  </Text>
                  {dept.counts.map((val, idx) => (
                    <Text
                      key={idx}
                      style={[styles.cell, styles.dayCell, styles.bold]}
                    >
                      {val}
                    </Text>
                  ))}
                </View>
              </React.Fragment>
            );
          })}

          {/* Grand Total Row */}
          <View style={styles.row}>
            <Text style={[styles.cell, styles.deptCell, styles.bold]}>
              Grand Total
            </Text>
            <Text style={[styles.cell, styles.totalCell, styles.bold]}>
              {grandTotalSum}
            </Text>
            {grandTotals.map((val, idx) => (
              <Text
                key={idx}
                style={[styles.cell, styles.dayCell, styles.bold]}
              >
                {val}
              </Text>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default MonthlySummaryPDF;
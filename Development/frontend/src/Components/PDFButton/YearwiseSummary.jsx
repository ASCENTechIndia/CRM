import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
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

const styles = StyleSheet.create({
  page: { padding: 20, fontFamily: "NotoSansDevanagari" },
  title: {
    fontSize: 14,
    marginBottom: 5,
    textAlign: "center",
    fontWeight: "bold",
  },
  table: { display: "table", width: "auto", border: "1px solid black" },
  tableRow: { flexDirection: "row" },
  headerCell: {
    fontWeight: "bold",
    fontSize: 10,
    padding: 5,
    border: "1px solid black",
    width: 40,
    textAlign: "center",
  },
  cell: {
    fontSize: 10,
    padding: 5,
    border: "1px solid black",
    width: 40,
    textAlign: "right",
  },
  deptTitle: {
    fontSize: 10,
    padding: 5,
    width: 120,
    fontWeight: "bold",
    textAlign: "left",
  },
  subTypeCell: {
    fontSize: 10,
    padding: 5,
    border: "1px solid black",
    width: 120,
  },
  totalCell: {
    fontSize: 10,
    padding: 5,
    border: "1px solid black",
    width: 50,
    textAlign: "right",
  },
  dates: {
    textAlign: "center",
    fontSize: "12px",
    marginBottom: 10,
  },
  corpName: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "NotoSansDevanagari",
    width: "100%", // ✅ Use registered font
  },
  deptTotalRow: {
    textAlign: "right",
    fontWeight: "bold",
  },
  grandTotalRow: {
    textAlign: "right",
    fontWeight: "bold",
    fontSize: 11,
  },
  tableRowDotted: {
  flexDirection: "row",
  borderBottomWidth: 1,
  borderBottomStyle: "dotted",
  borderBottomColor: "#000",
},

tableRowNoDotted: {
  flexDirection: "row",

  borderTopWidth: 2,
  borderTopColor: "#000",

  borderBottomWidth: 2,
  borderBottomColor: "#000",
},

});

const AnnualReportPDF = ({
  pdfDataa,
  corporationName,
  corporationLogo,
  fromDate = "",
  toDate = "",
}) => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const groupedData = pdfDataa.reduce((acc, curr) => {
    if (!acc[curr.department]) acc[curr.department] = [];
    acc[curr.department].push(curr);
    return acc;
  }, {});

  const grandTotals = Array(12).fill(0);
  let grandSum = 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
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
        <Text style={styles.title}>
          MonthWise Complaint Summary for the Year {pdfDataa[0]?.COMPYEAR || ""}
        </Text>
        {fromDate && toDate && (
          <Text style={styles.dates}>{fromDate + " - " + toDate}</Text>
        )}

        <View style={styles.table}>
          {/* Header Row */}
          <View style={styles.tableRow}>
            <Text style={[styles.headerCell, { width: 120 }]}></Text>
            <Text style={[styles.totalCell, { fontWeight: "bold" }]}>
              Total
            </Text>
            {months.map((m, i) => (
              <Text key={i} style={styles.headerCell}>
                {m}
              </Text>
            ))}
          </View>

          {/* Department-wise Data */}
          {Object.entries(groupedData).map(([dept, subtypes], i) => {
            const deptTotals = Array(12).fill(0);
            let deptSum = 0;

            return (
              <View key={i}>
                {/* Subtype Rows */}
                {subtypes.map((entry, j) => {
                  const rowTotal = entry.counts.reduce((a, b) => a + b, 0);
                  entry.counts.forEach((count, idx) => {
                    deptTotals[idx] += count;
                    grandTotals[idx] += count;
                    grandSum += count;
                  });
                  deptSum += rowTotal;

                  return (
                    <View style={styles.tableRowDotted} key={j}>
                      <Text style={styles.subTypeCell}>
                        {j === 0
                          ? `${dept} \n ${entry.COMPLSUBTYPE_SUBTUPE}`
                          : entry.COMPLSUBTYPE_SUBTUPE}
                      </Text>
                      <Text style={styles.totalCell}>{rowTotal}</Text>
                      {entry.counts.map((count, k) => (
                        <Text key={k} style={styles.cell}>
                          {count === 0 ? "" : count}
                        </Text>
                      ))}
                    </View>
                  );
                })}

                {/* Department Total Row - skip first column */}
                <View style={[styles.tableRowNoDotted, styles.deptTotalRow]}>
                  <Text style={styles.subTypeCell}>Total</Text>
                  <Text style={styles.totalCell}>  {deptSum === 0 ? "" : deptSum}</Text>
                  {deptTotals.map((count, idx) => (
                    <Text key={idx} style={styles.cell}>
                       {count === 0 ? "" : count}
                    </Text>
                  ))}
                </View>
              </View>
            );
          })}

          {/* Grand Total Row - skip first column */}
          <View style={[styles.tableRowNoDotted, styles.grandTotalRow]}>
            <Text style={[styles.subTypeCell, { fontSize: 10 }]}>
              Grand Total
            </Text>
            <Text style={styles.totalCell}>{grandSum}</Text>
            {grandTotals.map((count, idx) => (
              <Text key={idx} style={styles.cell}>
                {count}
              </Text>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default AnnualReportPDF;

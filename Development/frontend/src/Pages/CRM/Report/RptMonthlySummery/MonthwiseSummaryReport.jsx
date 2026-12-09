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
    textAlign: "start",
    padding: 2,
    flexGrow: 1,
  },
  cell: {
    fontSize: 8,
    textAlign: "left",
    padding: 2,
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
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
    padding: 4,
  },
  corpName: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "NotoSansDevanagari",
    width: "100%",
  },
  border: {
    borderBottom: "1px solid black",
  },
  dottedBorder: {
    borderTop: "1px dotted black",
  },
  normalFont: {
    fontWeight: "normal",
  },
});

const getMonthYearTitle = (data) => {
  if (!data?.length) return "Datewise Complaint Summary";
  const { COMPMONTH, COMPYEAR } = data[0];
  return `Datewise Complaint Summary for the Month ${monthNames[COMPMONTH]}, ${COMPYEAR}`;
};

const MonthwiseSummaryReport = ({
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

  let fullReportObj = [];
  let finalTotal = 0;
  data.forEach((row) => {
    const alreadyPresent = fullReportObj.some(
      (item) => item.department === row.department
    );
    if (alreadyPresent) {
      return;
    }

    const allSameDepartment = data.filter(
      (dept) => row.department === dept.department
    );
    const sameObj = allSameDepartment.map((val) => {
      let subTotal = 0;
      let object = val.days.reduce((obj, key, index) => {
        subTotal += val.counts[index];
        obj[key] = val.counts[index];
        return obj;
      }, {});
      object.subDeptName = val.COMPLSUBTYPE_SUBTUPE;
      object.subDeptTotal = subTotal;
      return object;
    });
    const total = sameObj.reduce((sum, curr) => {
      return sum + curr.subDeptTotal;
    }, 0);
    let totalArray = Array(31).fill(0);
    sameObj.forEach((record) => {
      for (let day = 1; day <= 31; day++) {
        const key = day.toString();
        totalArray[day - 1] += record[key] || 0;
      }
    });
    finalTotal += total;

    let obj = {
      department: row.department,
      subDepartment: sameObj,
      total: total,
      totalRow: totalArray,
    };
    fullReportObj.push(obj);
  });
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

        {/* Start your table coding here */}
        <View style={styles.table}>
          {/* Table Header Row */}
          <View style={styles.row}>
            {/* Department Header Cell - wider */}
            <View style={[styles.headerCell, styles.deptCell]}>
              <Text>Department</Text>
            </View>

            {/* Total Header Cell */}
            <View style={[styles.headerCell, styles.totalCell]}>
              <Text>Total</Text>
            </View>

            {/* Day Numbers Header Cells (1 to 31) */}
            {Array.from({ length: dayCount }, (_, i) => (
              <View
                key={`day-${i}`}
                style={[styles.headerCell, styles.dayCell]}
              >
                <Text>{i + 1}</Text>
              </View>
            ))}
          </View>

          {/* Table body Start here */}
          {fullReportObj.map((reportData, index) => {
            return (
              <View key={index} style={styles.border}>
                {reportData.subDepartment.map((row, idx) => {
                  return (
                    <View style={styles.dottedBorder} key={idx}>
                      <View style={styles.row}>
                        <View style={[styles.headerCell, styles.deptCell]}>
                          {idx === 0 ? (
                            <View
                              style={{
                                display: "flex",
                                flexDirection: "column",
                              }}
                            >
                              <Text>{reportData.department}</Text>
                              <Text style={styles.normalFont}>
                                {row.subDeptName}
                              </Text>
                            </View>
                          ) : (
                            <Text style={styles.normalFont}>
                              {row.subDeptName}
                            </Text>
                          )}
                        </View>
                        <View style={[styles.headerCell, styles.totalCell]}>
                          <Text style={styles.normalFont}>
                            {row.subDeptTotal}
                          </Text>
                        </View>
                        {Array.from({ length: dayCount }, (_, i) => (
                          <View
                            key={`day-${i}`}
                            style={[styles.headerCell, styles.dayCell]}
                          >
                            <Text style={styles.normalFont}>{row[i + 1]}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  );
                })}

                <View style={styles.row}>
                  <View style={[styles.headerCell, styles.deptCell]}>
                    <Text>Total</Text>
                  </View>
                  <View style={[styles.headerCell, styles.totalCell]}>
                    <Text style={styles.normalFont}>{reportData.total}</Text>
                  </View>
                  {reportData.totalRow.map((val, indexValue) => {
                    return (
                      <React.Fragment>
                        <View
                          key={`day-${indexValue}`}
                          style={[styles.headerCell, styles.dayCell]}
                        >
                          <Text style={styles.normalFont}>{val}</Text>
                        </View>
                      </React.Fragment>
                    );
                  })}
                </View>
              </View>
            );
          })}
          <View style={styles.row}>
            <View style={[styles.headerCell, styles.deptCell]}>
              <Text>Grand Total</Text>
            </View>

            <View style={[styles.headerCell, styles.totalCell]}>
              <Text>{grandTotalSum}</Text>
            </View>
            {grandTotals.map((val, idxx) => (
              <View key={`${idxx}`} style={[styles.headerCell, styles.dayCell]}>
                <Text>{val}</Text>
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default MonthwiseSummaryReport;

import React from "react";
import {
    Page,
    Text,
    View,
    Document,
    StyleSheet,
    Font,
} from "@react-pdf/renderer";
import moment from "moment";

// ✅ Font (for Marathi)
Font.register({
    family: "NotoSansDevanagari",
    src: "/fonts/NotoSansDevanagari-Regular.ttf",
});

// ✅ Styles
const styles = StyleSheet.create({
    page: {
        padding: 20,
        fontSize: 10,
        fontFamily: "NotoSansDevanagari",
    },

    header: {
        textAlign: "center",
        marginBottom: 10,
    },
    municipal: {
        fontSize: 16,
        fontWeight: 700,
    },
    title: {
        fontSize: 11,
        fontWeight: 500,
        marginTop: 4,
    },
    date: {
        fontSize: 13,
        marginTop: 4,
        fontWeight: 500
    },

    table: {
        marginTop: 6,
        borderWidth: 1,
        borderColor: "#000",
    },

    row: {
        flexDirection: "row",
    },

    cell: {
        // borderWidth: 1,
        // borderColor: "#000",
        padding: 4,
        textAlign: "center",
        fontSize: 10,
    },

    headerCell: {
        backgroundColor: "#fff",
        fontWeight: "bold",
    },

    // Column widths
    colSr: { width: "8%" },
    colDept: { width: "32%", textAlign: "left", paddingLeft: 5 },
    col: { width: "15%" },

    totalRow: {
        fontWeight: "bold",
    },

    dataRow: {
        flexDirection: "row",
        minHeight: 30, 
    },

    dataCell: {
        paddingVertical: 8, 
        paddingHorizontal: 4,
        fontSize: 9,
        textAlign: "center",
    },
});

// ✅ Component
const AgingReportPDF = ({
    data = [],
    totals = {},
    municipalText,
    fromDate,
    toDate,
}) => {
    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.municipal}>
                        {municipalText || "मालेगाव महानगरपालिका मालेगाव"}
                    </Text>

                    <Text style={styles.title}>
                        Greviance Pendency Aging Report
                    </Text>

                    <Text style={styles.date}>
                        दिनांकापासून{" "}
                        {fromDate ? moment(fromDate).format("DD-MM-YYYY") : "-"} ते दिनांकापर्यंत{" "}
                        {toDate ? moment(toDate).format("DD-MM-YYYY") : "-"}
                    </Text>
                </View>

                {/* Table */}
                <View style={styles.table}>
                    {/* Header Row */}
                    <View style={styles.row}>
                        <Text style={[styles.cell, styles.headerCell, styles.colSr, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            अ.क्र.
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.colDept, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            विभागाचे नाव
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            एकूण
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            बंद
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            प्रलंबित
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                            Escalation
                        </Text>
                        <Text style={[styles.cell, styles.headerCell, styles.col, { borderBottomWidth: 1 }]}>
                            मागणी
                        </Text>
                    </View>

                    {/* Data Rows */}
                    {data.map((row, index) => (
                        <View style={styles.dataRow} key={index}>
                            <Text style={[styles.dataCell, styles.colSr, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {index + 1}
                            </Text>
                            <Text style={[styles.dataCell, styles.colDept, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {row.department || ""}
                            </Text>
                            <Text style={[styles.dataCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {row.total || 0}
                            </Text>
                            <Text style={[styles.dataCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {row.closed || 0}
                            </Text>
                            <Text style={[styles.dataCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {row.pending || 0}
                            </Text>
                            <Text style={[styles.dataCell, styles.col, { borderRightWidth: 1, borderBottomWidth: 1 }]}>
                                {row.escalation || 0}
                            </Text>
                            <Text style={[styles.dataCell, styles.col, { borderBottomWidth: 1 }]}>
                                {row.demand || 0}
                            </Text>
                        </View>
                    ))}

                    {/* Total Row */}
                    <View style={styles.row}>
                        <Text style={[styles.cell, styles.colSr, { borderRightWidth: 1 }]}></Text>
                        <Text style={[styles.cell, styles.colDept, styles.totalRow, { borderRightWidth: 1 }]}>
                            Total
                        </Text>
                        <Text style={[styles.cell, styles.col, styles.totalRow, { borderRightWidth: 1 }]}>
                            {totals.total || 0}
                        </Text>
                        <Text style={[styles.cell, styles.col, styles.totalRow, { borderRightWidth: 1 }]}>
                            {totals.closed || 0}
                        </Text>
                        <Text style={[styles.cell, styles.col, styles.totalRow, { borderRightWidth: 1 }]}>
                            {totals.pending || 0}
                        </Text>
                        <Text style={[styles.cell, styles.col, styles.totalRow, { borderRightWidth: 1 }]}>
                            {totals.escalation || 0}
                        </Text>
                        <Text style={[styles.cell, styles.col, styles.totalRow]}>
                            {totals.demand || 0}
                        </Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
};

export default AgingReportPDF;
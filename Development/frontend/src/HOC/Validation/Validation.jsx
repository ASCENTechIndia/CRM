import * as Yup from "yup";
import { getValidationRules } from "./rules";
//import { useLanguage } from "../../Context/LanguageProvider";

export const ValidationSchemas = (translate) => {
  const validationRules = getValidationRules(translate);

  return {
    authlist: Yup.object().shape({fromDate: validationRules.date,
            toDate: validationRules.date,}),
    searchComplaintStatus: Yup.object().shape({
      compno: Yup.string().required(translate("This field is required")),
      mobno: Yup.string().notRequired(),
    }),
    authmaster: Yup.object().shape({
      rtype: validationRules.selectedOption,
      reason: validationRules.optionalName,
    }),
    compstatusUpd2: Yup.object().shape({
      pdate: validationRules.date,
      remark: Yup.string().required(translate("This field is required")),
      cstatus: validationRules.selectedOption,
    }),
    compstatusUpd: Yup.object().shape({
      pdate: validationRules.date,
      remark: Yup.string().required(translate("This field is required")),
      cstatus: validationRules.selectedOption,
      // psize: Yup.string().notRequired,
  dtype: Yup.string().notRequired(),
    }),
    compstatusReassign: Yup.object().shape({
     pdate: validationRules.date,
      remark: Yup.string().required(translate("This field is required")),
      cstatus: validationRules.selectedOption,
       dept: Yup.string().required("Department is required"),
  level: Yup.string().required("Role is required"),
  assignUser: Yup.string().required("Assign User is required"),
}),
    compentrycom: Yup.object().shape({
      department: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
      stype: validationRules.selectedOption,
      ward: validationRules.selectedOption,
      cname: validationRules.name,
      email: validationRules.email,
      mobileno: validationRules.phone,
      address: validationRules.address,
      complaint: Yup.string().required(translate("This field is required")),
      source: validationRules.selectedOption,
      department2: Yup.array().min(1, translate("This field is required")),
      landmark: Yup.string().required(translate("This field is required")),
      photo: validationRules.optionalName,
      pdf: validationRules.requiredFile,
    }),
    userdeptconfig: Yup.object().shape({
      ulbname: validationRules.selectedOption,
      user: validationRules.selectedOption,
    }),
    userassignconfig: Yup.object().shape({
      department: validationRules.selectedOption,
      designation: validationRules.selectedOption,
      user: validationRules.selectedOption,
    }),
    compentry: Yup.object().shape({
      department: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
      stype: validationRules.selectedOption,
      ward: validationRules.selectedOption,
      cname: validationRules.name,
      email: Yup.string().notRequired(),
      mobileno: validationRules.phone,
      address: validationRules.address,
      complaint: Yup.string().required(translate("This field is required")),
      source: Yup.string().notRequired(),
      landmark: Yup.string().notRequired(),
      pdf: Yup.string().notRequired(),
      photo: Yup.string().notRequired(),
    }),
    compagingreport: Yup.object().shape({
      dob: validationRules.date,
      dob2: validationRules.date,
      department: validationRules.selectedOption,
    }),
    searchcomp: Yup.object().shape({
      ward: validationRules.selectedOption,
      cname: validationRules.name,
      email: validationRules.email,
      complaintno: validationRules.appNo,
      department: validationRules.selectedOption,
      status: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
      stype: validationRules.selectedOption,
      dob: validationRules.date,
      dob2: validationRules.date,
      mobileno: validationRules.phone,
    }),
    resetpassword: Yup.object().shape({ userid: validationRules.appNo }),
    resetpassword2: Yup.object().shape({
      newPassword: validationRules.password,
      confirmPassword: validationRules.confirmPassword,
    }),
    mobversion: Yup.object().shape({ mobver: validationRules.appNo }),
    menuaccess: Yup.object().shape({
      department: validationRules.selectedOption,
    }),
    changepassword: Yup.object().shape({
      userid: validationRules.appNo,
      oldPassword: validationRules.oldPassword,
      newPassword: validationRules.password,
      confirmPassword: validationRules.confirmPassword,
    }),
    compstatuslist: Yup.object().shape({
      ward: validationRules.selectedOption,
    }),
    compstypemast: Yup.object().shape({
      department: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
      stype: Yup.string().required(translate("This field is required")),
      smtype: Yup.string().required(translate("This field is required")),
      l1: validationRules.formNo,
      l2: validationRules.formNo,
      l3: validationRules.formNo,
      aStatus: "",
    }),
    comtypemst: Yup.object().shape({
      department: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
    }),
    complainsubconfig: Yup.object().shape({
      mname: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
    }),
    commastconfig: Yup.object().shape({
      cname: validationRules.selectedOption,
    }),
    usermaster: Yup.object().shape({
      userId: validationRules.appNo,
      uName: validationRules.name,
      mobileno: validationRules.phone,
      password: validationRules.password,
      cpassword: validationRules.confirmPassword,
      department: validationRules.selectedOption,
      designation: validationRules.selectedOption,
      dob: validationRules.date,
      tdate: validationRules.date,
    }),
    userlist: Yup.object().shape({
      ward: validationRules.selectedOption,
    }),

    departmentMaster: Yup.object().shape({
      EName: validationRules.name,
      MName: validationRules.name,
      SName: validationRules.name,
      aStatus: Yup.string().required(translate("This field is required")),
    }),

    monthlysummery: Yup.object().shape({
      radiobtn3: validationRules.radioOption,
      fromdate: validationRules.date,
      todate: validationRules.date,
    }),

    complaintclosed: Yup.object().shape({
      ward: validationRules.selectedOption,
      fromdate: validationRules.date,
      todate: validationRules.date,
    }),

    webservice: Yup.object().shape({
      userId: validationRules.selectedOption,
      fromdate: validationRules.date,
      todate: validationRules.date,
    }),

    complaintdet: Yup.object().shape({
      ward: validationRules.selectedOption,
      fromdate: validationRules.date,
      todate: validationRules.date,
      status: validationRules.selectedOption,
      ctype: validationRules.selectedOption,
      csubtype: validationRules.selectedOption,
      cno: validationRules.appNo,
      dept: validationRules.selectedOption,
    }),
    assignComplaint: Yup.object().shape({
      dept: validationRules.selectedOption,
      sercalladate: validationRules.date,
      status: validationRules.selectedOption,
      atuser: validationRules.selectedOption,
    }),
  };
};

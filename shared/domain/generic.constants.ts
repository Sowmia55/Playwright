import dayjs from "dayjs";

export enum DateFormat {
  apiFormat = "YYYY-MM-DD",
  uiFormat = "MM/DD/YYYY",
  uiPascalFormat = "MM-DD-YYYY",
  /** Short Locale format without leading zeros, e.g. "1/5/2024" */
  uiShortFormat = "M/D/YYYY",
  /** Long display format, e.g. "Jan 05, 2024" */
  displayFormat = "MMM DD, YYYY",
  /** Short 2-digit year format, e.g. "01/05/24" */
  uiShortYearFormat = "MM/DD/YY",
  /** Short Locale format without leading zeros, 2-digit year, e.g. "1/5/24" */
  uiShortCompactYearFormat = "M/D/YY",
}

/** Coverage date inputs from API/UI (slash UI dates and ISO API dates). */
export const COVERAGE_DATE_FORMATS = [DateFormat.uiFormat, DateFormat.apiFormat] as const;

export enum RelCodes {
  Subscriber = "EE",
  DependentSpouse = "SP",
  DependentChild = "CH",
  FormerSpouse = "FS",
  OtherDependent = "OD",
  StepChild = "SC",
  AdultDependent = "AD",
  Delegate = "DG",
}

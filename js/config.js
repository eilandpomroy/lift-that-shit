// The Google Sheet the dashboard reads. It must be viewable by anyone with the link
// (Share > General access > Anyone with the link > Viewer).
window.LTS_CONFIG = {
  sheetId: "16v0hagz773nAJEoAv6y7GFC9_ktRQLz_Oj63kujpR64",
  groupTab: "Group",
  summaryRange: "A4:B12",   // the group totals block
  objectCell: "B6",         // current object name
  weekStartCell: "B11",     // date the current week started
  boardRange: "A16:H27",    // one row per player on the leaderboard (12 players)
  refreshMinutes: 5
};

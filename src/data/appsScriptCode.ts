/**
 * Google Apps Script backend and sheet schemas for SPH Media - Project Portfolio
 */

export { APPS_SCRIPT_INDEX_HTML } from './appsScriptIndexHtml';

export const APPS_SCRIPT_BACKEND_CODE = `/**
 * Google Apps Script Backend for SPH Media - Project Portfolio
 * Paste this into Code.gs in your Google Apps Script project bound to your Google Sheet.
 */

function doGet(e) {
  // Handle direct JSON API request if ?action=... is supplied
  if (e && e.parameter && e.parameter.action) {
    return handleApiRequest(e.parameter.action, e.parameter);
  }

  // Attempt to load Index file if user created Index.html in Apps Script
  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('SPH Media - Project Portfolio')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (err) {
    // If no Index.html file exists in the Apps Script project, render setup instructions
    return HtmlService.createHtmlOutput(getSetupGuideHtml())
      .setTitle('SPH Media - Setup Required')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
}

function doPost(e) {
  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }
    var action = data.action || (e && e.parameter && e.parameter.action);
    return handleApiRequest(action, data);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function handleApiRequest(action, params) {
  try {
    var result;
    if (action === 'getDashboardData') {
      result = getDashboardData();
    } else if (action === 'upsertProject') {
      result = upsertProject(params.project);
    } else if (action === 'deleteProject') {
      result = deleteProject(params.projectId);
    } else if (action === 'upsertActivity') {
      result = upsertActivity(params.activity);
    } else if (action === 'deleteActivity') {
      result = deleteActivity(params.activityId);
    } else if (action === 'upsertRaidItem') {
      result = upsertRaidItem(params.raidItem);
    } else if (action === 'deleteRaidItem') {
      result = deleteRaidItem(params.raidId);
    } else if (action === 'upsertTask') {
      result = upsertTask(params.task);
    } else if (action === 'deleteTask') {
      result = deleteTask(params.taskId);
    } else if (action === 'addComment') {
      result = addComment(params.activityId, params.commentText);
    } else if (action === 'addRaidComment') {
      result = addRaidComment(params.raidId, params.commentText);
    } else if (action === 'getLogs') {
      result = getLogs();
    } else if (action === 'ping') {
      result = { status: 'ok', timestamp: new Date().toISOString() };
    } else {
      throw new Error('Unknown action: ' + action);
    }
    return ContentService.createTextOutput(JSON.stringify({ success: true, data: result }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getSetupGuideHtml() {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>SPH Media Portfolio Setup</title>'
    + '<style>'
    + 'body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#020617;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;box-sizing:border-box;}'
    + '.card{background:#0f172a;border:1px solid #1e293b;border-radius:16px;padding:36px;max-width:560px;width:100%;box-shadow:0 25px 50px rgba(0,0,0,0.6);}'
    + 'h2{color:#38bdf8;margin-top:0;font-size:22px;font-weight:700;}p{color:#94a3b8;font-size:14px;line-height:1.6;}'
    + 'ol{color:#cbd5e1;font-size:14px;line-height:1.8;padding-left:20px;margin:20px 0;}'
    + 'code{background:#1e293b;padding:3px 8px;border-radius:4px;color:#38bdf8;font-family:monospace;font-size:13px;}'
    + '.tip{background:#064e3b/40;border:1px solid #059669;padding:14px 18px;border-radius:8px;font-size:13px;color:#a7f3d0;margin-top:20px;}'
    + '</style></head><body><div class="card">'
    + '<h2>Index.html File Required</h2>'
    + '<p>You have successfully deployed <code>Code.gs</code>! To complete hosting this app 100% inside Google Apps Script:</p>'
    + '<ol>'
    + '<li>In this Apps Script editor, click the <b>+</b> (Add a file) icon next to <i>Files</i>.</li>'
    + '<li>Select <b>HTML</b> and name it exactly <code>Index</code> (it creates <code>Index.html</code>).</li>'
    + '<li>Copy the standalone bundle using <b>Copy Standalone Index.html</b> in the app, and paste it into <code>Index.html</code>.</li>'
    + '<li>Click <b>Deploy &gt; Manage deployments &gt; Edit (pencil) &gt; Version: New version &gt; Deploy</b>.</li>'
    + '</ol>'
    + '<div class="tip">All 7 Google Sheets database tabs and backend RPC methods are already configured. Adding Index.html completes the 100% standalone deployment!</div>'
    + '</div></body></html>';
}

// ---------------------------------------------------------
// CACHE & LOGGING UTILITIES
// ---------------------------------------------------------

function clearDashboardCache() {
  try {
    var cache = CacheService.getScriptCache();
    cache.remove('dashboardData');
  } catch (e) {}
}

function logAction(actionType, targetName, details) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var sheet = ss.getSheetByName('ActionLog');
    if (!sheet) return;
    
    var userEmail = Session.getActiveUser().getEmail() || 'samuellim@sph.com.sg';
    var timestamp = new Date().toISOString();
    sheet.appendRow([timestamp, userEmail, actionType, targetName, details || '']);
  } catch (e) {}
}

function getLogs() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return [];
    var sheet = ss.getSheetByName('ActionLog');
    if (!sheet) return [];
    
    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    return data.slice(1).map(function(row) {
      return {
        timestamp: row[0],
        email: row[1],
        actionType: row[2],
        targetName: row[3],
        details: row[4]
      };
    }).reverse();
  } catch (e) {
    return [];
  }
}

// ---------------------------------------------------------
// MAIN DATA FETCH
// ---------------------------------------------------------

function getDashboardData() {
  var userEmail = 'samuellim@sph.com.sg';
  try {
    var email = Session.getActiveUser().getEmail();
    if (email) userEmail = email;
  } catch (e) {}

  var cache = CacheService.getScriptCache();
  var cachedData = cache ? cache.get('dashboardData') : null;
  
  if (cachedData) {
    try {
      var parsedData = JSON.parse(cachedData);
      parsedData.currentUser = userEmail;
      return parsedData;
    } catch (e) {}
  }

  var ss;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (err) {
    ss = null;
  }
  
  if (!ss) {
    return {
      projects: getSampleProjectsData(),
      currentUser: userEmail
    };
  }

  // Ensure 7 tabs exist
  if (!ss.getSheetByName('Projects')) {
    setupSheetTabs();
  }

  var getSheetData = function(name) {
    var sheet = ss.getSheetByName(name);
    return sheet ? sheet.getDataRange().getValues() : [];
  };

  var projectsData = getSheetData('Projects');
  // Auto-seed initial data if projects sheet is empty
  if (projectsData.length <= 1) {
    seedInitialSheetData(ss);
    projectsData = getSheetData('Projects');
  }

  var activitiesData = getSheetData('Activities');
  var raidData = getSheetData('RaidLog');
  var commentsData = getSheetData('Comments');
  var raidCommentsData = getSheetData('RaidComments');
  var tasksData = getSheetData('Tasks');

  var projectsList = [];
  var projectsMap = {};

  // 1. Parse Projects
  if (projectsData.length > 1) {
    projectsData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var proj = {
        id: String(row[0]),
        name: row[1] || 'Unnamed Project',
        sponsor: row[2] || '',
        manager: row[3] || '',
        techLead: row[4] || '',
        teamMembers: row[5] || '',
        objective: row[6] || '',
        scope: row[7] || '',
        budget: row[8] || '$0',
        actualSpend: row[9] || '$0',
        overallStatus: row[10] || 'Not Started',
        department: row[11] || 'Infra & Ops',
        projectType: row[12] || '',
        activities: [],
        raidItems: [],
        tasks: []
      };
      projectsMap[proj.id] = proj;
      projectsList.push(proj);
    });
  }

  // 2. Parse Activities
  var activitiesMap = {};
  if (activitiesData.length > 1) {
    activitiesData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var act = {
        id: String(row[0]),
        projectId: String(row[1]),
        name: row[2] || '',
        startYear: Number(row[3]) || 2026,
        startMonth: Number(row[4]) || 0,
        duration: Number(row[5]) || 1,
        status: row[6] || 'Not Started',
        isMilestone: row[7] === true || row[7] === 'TRUE',
        category: row[8] || 'Execution',
        level: Number(row[9]) || 1,
        parentActivityId: row[10] ? String(row[10]) : '',
        comments: []
      };
      if (projectsMap[act.projectId]) {
        projectsMap[act.projectId].activities.push(act);
        activitiesMap[act.id] = act;
      }
    });
  }
  
  // 3. Parse Activity Comments
  if (commentsData.length > 1) {
    commentsData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var comment = {
        id: String(row[0]),
        activityId: String(row[1]),
        timestamp: row[2],
        userEmail: row[3],
        commentText: row[4]
      };
      if (activitiesMap[comment.activityId]) {
        activitiesMap[comment.activityId].comments.push(comment);
      }
    });
  }

  // 4. Parse RAID Log
  var raidMap = {};
  if (raidData.length > 1) {
    var hasTreatmentCol = raidData[0] && (raidData[0].length >= 9 || String(raidData[0][4]).toLowerCase().includes('treatment'));
    raidData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var raidItem = {
        id: String(row[0]),
        projectId: String(row[1]),
        type: row[2] || 'Risk',
        description: row[3] || '',
        treatmentAction: hasTreatmentCol ? (row[4] || '') : '',
        owner: (hasTreatmentCol ? row[5] : row[4]) || '',
        status: (hasTreatmentCol ? row[6] : row[5]) || 'Open',
        startDate: (hasTreatmentCol ? row[7] : row[6]) ? new Date(hasTreatmentCol ? row[7] : row[6]).toISOString() : '',
        endDate: (hasTreatmentCol ? row[8] : row[7]) ? new Date(hasTreatmentCol ? row[8] : row[7]).toISOString() : '',
        comments: []
      };
      if (projectsMap[raidItem.projectId]) {
        projectsMap[raidItem.projectId].raidItems.push(raidItem);
        raidMap[raidItem.id] = raidItem;
      }
    });
  }

  // 5. Parse RAID Comments
  if (raidCommentsData.length > 1) {
    raidCommentsData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var comment = {
        id: String(row[0]),
        raidId: String(row[1]),
        timestamp: row[2],
        userEmail: row[3],
        commentText: row[4]
      };
      if (raidMap[comment.raidId]) {
        raidMap[comment.raidId].comments.push(comment);
      }
    });
  }

  // 6. Parse Tasks (Action Items)
  if (tasksData.length > 1) {
    tasksData.slice(1).forEach(function(row) {
      if (!row[0]) return;
      var task = {
        id: String(row[0]),
        projectId: String(row[1]),
        date: row[2] ? new Date(row[2]).toISOString() : '',
        name: row[3] || '',
        details: row[4] || '',
        status: row[5] || 'Pending'
      };
      if (projectsMap[task.projectId]) {
        projectsMap[task.projectId].tasks.push(task);
      }
    });
  }

  var result = { projects: projectsList };
  if (cache) {
    try {
      cache.put('dashboardData', JSON.stringify(result), 900);
    } catch (e) {}
  }
  result.currentUser = userEmail;
  return result;
}

// ---------------------------------------------------------
// CRUD OPERATIONS
// ---------------------------------------------------------

function upsertProject(proj) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Projects');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  var rowIndex = -1;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(proj.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  var rowData = [
    proj.id,
    proj.name || '',
    proj.sponsor || '',
    proj.manager || '',
    proj.techLead || '',
    proj.teamMembers || '',
    proj.objective || '',
    proj.scope || '',
    proj.budget || '$0',
    proj.actualSpend || '$0',
    proj.overallStatus || 'Not Started',
    proj.department || 'Infra & Ops',
    proj.projectType || 'Key Project'
  ];

  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    logAction('UPDATE', proj.name, 'Updated project details in Google Sheet.');
  } else {
    sheet.appendRow(rowData);
    logAction('CREATE', proj.name, 'Created new project in Google Sheet.');
  }
  
  clearDashboardCache();
  return proj;
}

function deleteProject(projectId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  
  var deleteFromSheet = function(sheetName, idColIndex) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return;
    var data = sheet.getDataRange().getValues();
    for (var i = data.length - 1; i >= 1; i--) {
      if (String(data[i][idColIndex]) === String(projectId)) {
        sheet.deleteRow(i + 1);
      }
    }
  };

  deleteFromSheet('Projects', 0);
  deleteFromSheet('Activities', 1);
  deleteFromSheet('RaidLog', 1);
  deleteFromSheet('Tasks', 1);

  logAction('DELETE', projectId, 'Deleted project and all related sheet records.');
  clearDashboardCache();
  return { success: true, projectId: projectId };
}

function upsertActivity(act) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Activities');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  var rowIndex = -1;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(act.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  var rowData = [
    act.id,
    act.projectId,
    act.name || '',
    act.startYear || 2026,
    act.startMonth !== undefined ? act.startMonth : 0,
    act.duration || 1,
    act.status || 'Not Started',
    act.isMilestone ? true : false,
    act.category || 'Execution',
    act.level || 1,
    act.parentActivityId || ''
  ];

  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    logAction('UPDATE', act.name, 'Updated activity in Google Sheet.');
  } else {
    sheet.appendRow(rowData);
    logAction('CREATE', act.name, 'Created new activity in Google Sheet.');
  }
  
  clearDashboardCache();
  return act;
}

function deleteActivity(activityId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Activities');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][0]) === String(activityId)) {
      sheet.deleteRow(i + 1);
      break;
    }
  }

  // Delete comments
  var commSheet = ss.getSheetByName('Comments');
  if (commSheet) {
    var cData = commSheet.getDataRange().getValues();
    for (var j = cData.length - 1; j >= 1; j--) {
      if (String(cData[j][1]) === String(activityId)) {
        commSheet.deleteRow(j + 1);
      }
    }
  }

  logAction('DELETE', activityId, 'Deleted activity and comments from Google Sheet.');
  clearDashboardCache();
  return { success: true, activityId: activityId };
}

function upsertRaidItem(item) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('RaidLog');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  var rowIndex = -1;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(item.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  var rowData = [
    item.id,
    item.projectId,
    item.type || 'Risk',
    item.description || '',
    item.treatmentAction || '',
    item.owner || '',
    item.status || 'Open',
    item.startDate || '',
    item.endDate || ''
  ];

  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    logAction('UPDATE', item.type, 'Updated RAID item in Google Sheet.');
  } else {
    sheet.appendRow(rowData);
    logAction('CREATE', item.type, 'Created new RAID item in Google Sheet.');
  }
  
  clearDashboardCache();
  return item;
}

function deleteRaidItem(raidId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('RaidLog');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][0]) === String(raidId)) {
      sheet.deleteRow(i + 1);
      break;
    }
  }

  // Delete RAID comments
  var commSheet = ss.getSheetByName('RaidComments');
  if (commSheet) {
    var cData = commSheet.getDataRange().getValues();
    for (var j = cData.length - 1; j >= 1; j--) {
      if (String(cData[j][1]) === String(raidId)) {
        commSheet.deleteRow(j + 1);
      }
    }
  }

  logAction('DELETE', raidId, 'Deleted RAID item from Google Sheet.');
  clearDashboardCache();
  return { success: true, raidId: raidId };
}

function upsertTask(task) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Tasks');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  var rowIndex = -1;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(task.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  var rowData = [
    task.id,
    task.projectId,
    task.date || new Date().toISOString(),
    task.name || '',
    task.details || '',
    task.status || 'Pending'
  ];

  if (rowIndex > -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    logAction('UPDATE', task.name, 'Updated task in Google Sheet.');
  } else {
    sheet.appendRow(rowData);
    logAction('CREATE', task.name, 'Created new task in Google Sheet.');
  }
  
  clearDashboardCache();
  return task;
}

function deleteTask(taskId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Tasks');
  if (!sheet) return;
  var data = sheet.getDataRange().getValues();
  
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][0]) === String(taskId)) {
      sheet.deleteRow(i + 1);
      break;
    }
  }

  logAction('DELETE', taskId, 'Deleted action item from Google Sheet.');
  clearDashboardCache();
  return { success: true, taskId: taskId };
}

function addComment(activityId, commentText) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('Comments');
  if (!sheet) return;
  
  var id = 'c-' + Date.now();
  var timestamp = new Date().toISOString();
  var userEmail = Session.getActiveUser().getEmail() || 'samuellim@sph.com.sg';
  
  sheet.appendRow([id, activityId, timestamp, userEmail, commentText]);
  logAction('COMMENT', 'Activity', 'Added discussion comment.');
  clearDashboardCache();
  
  return { id: id, activityId: activityId, timestamp: timestamp, userEmail: userEmail, commentText: commentText };
}

function addRaidComment(raidId, commentText) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName('RaidComments');
  if (!sheet) return;
  
  var id = 'rc-' + Date.now();
  var timestamp = new Date().toISOString();
  var userEmail = Session.getActiveUser().getEmail() || 'samuellim@sph.com.sg';
  
  sheet.appendRow([id, raidId, timestamp, userEmail, commentText]);
  logAction('COMMENT', 'RAID Item', 'Added RAID discussion comment.');
  clearDashboardCache();
  
  return { id: id, raidId: raidId, timestamp: timestamp, userEmail: userEmail, commentText: commentText };
}

// ---------------------------------------------------------
// ONE-CLICK SHEET SETUP & INITIAL SEEDING
// ---------------------------------------------------------

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SPH Portfolio')
    .addItem('Initialize / Verify All Tabs', 'setupSheetTabs')
    .addItem('Clear Cache', 'clearDashboardCache')
    .addToUi();
}

function setupSheetTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var tabs = [
    {
      name: 'Projects',
      headers: ['id', 'name', 'sponsor', 'manager', 'techLead', 'teamMembers', 'objective', 'scope', 'budget', 'actualSpend', 'overallStatus', 'department', 'projectType']
    },
    {
      name: 'Activities',
      headers: ['id', 'projectId', 'name', 'startYear', 'startMonth', 'duration', 'status', 'isMilestone', 'category', 'level', 'parentActivityId']
    },
    {
      name: 'RaidLog',
      headers: ['id', 'projectId', 'type', 'description', 'treatmentAction', 'owner', 'status', 'startDate', 'endDate']
    },
    {
      name: 'Tasks',
      headers: ['id', 'projectId', 'date', 'name', 'details', 'status']
    },
    {
      name: 'Comments',
      headers: ['id', 'activityId', 'timestamp', 'userEmail', 'commentText']
    },
    {
      name: 'RaidComments',
      headers: ['id', 'raidId', 'timestamp', 'userEmail', 'commentText']
    },
    {
      name: 'ActionLog',
      headers: ['timestamp', 'email', 'actionType', 'targetName', 'details']
    }
  ];

  for (var i = 0; i < tabs.length; i++) {
    var tab = tabs[i];
    var sheet = ss.getSheetByName(tab.name);
    if (!sheet) {
      sheet = ss.insertSheet(tab.name);
    }
    var firstVal = sheet.getRange(1, 1).getValue();
    if (!firstVal || String(firstVal).trim() === '') {
      sheet.getRange(1, 1, 1, tab.headers.length).setValues([tab.headers]);
      sheet.getRange(1, 1, 1, tab.headers.length).setFontWeight('bold').setBackground('#0f172a').setFontColor('#f8fafc');
      sheet.setFrozenRows(1);
    }
  }

  // Remove default blank Sheet1 if other tabs exist
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() <= 1) {
    try { ss.deleteSheet(defaultSheet); } catch (e) {}
  }

  var projSheet = ss.getSheetByName('Projects');
  if (projSheet && projSheet.getLastRow() <= 1) {
    seedInitialSheetData(ss);
  }

  SpreadsheetApp.getActiveSpreadsheet().toast('All 7 SPH Portfolio tabs successfully initialized with data!', 'Setup Complete', 5);
}

function seedInitialSheetData(ss) {
  if (!ss) return;
  
  var projectsSheet = ss.getSheetByName('Projects');
  if (projectsSheet && projectsSheet.getLastRow() <= 1) {
    var initialProjects = [
      ['p1789623134293', 'Windows Servers OS Upgrade (Phase 2)', 'Jeffrey Toh', 'Samuel Lim', 'Chong Ai Chung', 'Ang Lian Ann, Ramakrishna Annepu, Adlin Huang, Ng Kim Yong, Anton Manoj', 'Upgrade 184 legacy Windows Servers in 2 Phases (94 x 2016, 93 x 2019) to Windows Server 2022/2025. Strengthen cybersecurity posture and enhance infrastructure sustainability.', '- Upgrade 93 legacy on-prem 2019 servers to 2022 or 2025\\n- Controlled batch upgrades\\n- Mitigate cyber risks and ensure compliance', '$350K', '$120K', 'On Track', 'Infra & Ops', 'Key Project'],
      ['p1789623134294', 'Cloud FinOps & Cost Governance Automation', 'Jeffrey Toh', 'Samuel Lim', 'Tan Boon Wee', 'Goh Wei Kiat, Nurul Huda', 'Implement real-time cloud cost anomaly detection, automated idle resource rightsizing, and unit economics tracking across AWS and GCP to achieve 22% annual cloud OPEX savings.', '- Multi-cloud cost anomaly alerts\\n- Automated EBS & EC2 rightsizing\\n- FinOps KPIs dashboard', '$180K', '$65K', 'On Track', 'Infra & Ops', 'Key Project'],
      ['p1789623134295', 'Newsroom CMS Modernization & Headless Architecture', 'Eugene Wee', 'Samuel Lim', 'Chua Wei Min', 'Sarah Tan, Derrick Lee, Keith Wong', 'Modernize editorial publishing workflow with a headless multi-tenant CMS, reducing article publishing latency by 40% and enabling omnichannel distribution across all news titles.', '- Headless CMS migration\\n- Real-time collaborative editor\\n- Media asset workflow automation', '$500K', '$210K', 'In Progress', 'Product & Tech', 'Key Project'],
      ['p1789623134296', 'Unified Enterprise Data Warehouse & Analytics Platform', 'Kaythaya Maw', 'Samuel Lim', 'Dr. Arun Kumar', 'Priya Sharma, Kenneth Low', 'Consolidate reader engagement, subscriber retention, and ad revenue data into a unified BigQuery warehouse for predictive analytics and personalized content recommendation models.', '- Ingest data pipelines\\n- BigQuery semantic layer\\n- Real-time reader segment analytics', '$420K', '$150K', 'On Track', 'Data & AI', 'Key Project'],
      ['p1789623134297', 'Zero Trust Network Access (ZTNA) Rollout', 'Jeffrey Toh', 'Samuel Lim', 'Mark Yeo', 'David Chen, Melissa Koh', 'Replace legacy VPN infrastructure with identity-aware Zero Trust network architecture, enforcing continuous device posture assessment and microsegmentation for all staff and vendors.', '- Identity-aware proxy deployment\\n- Conditional access policies\\n- Secure remote access for 3,500+ employees', '$280K', '$95K', 'On Track', 'Cybersecurity', 'Key Project']
    ];
    projectsSheet.getRange(2, 1, initialProjects.length, initialProjects[0].length).setValues(initialProjects);
  }

  var activitiesSheet = ss.getSheetByName('Activities');
  if (activitiesSheet && activitiesSheet.getLastRow() <= 1) {
    var initialActivities = [
      ['act-ws-1', 'p1789623134293', 'Phase 1 Audit & Compatibility Assessment', 2026, 0, 2, 'Completed', true, 'Planning', 1, ''],
      ['act-ws-2', 'p1789623134293', 'Pilot Batch OS Upgrade (10 Servers)', 2026, 2, 1.5, 'Completed', true, 'Execution', 2, 'act-ws-1'],
      ['act-ws-3', 'p1789623134293', 'Production Wave 1: Core Infra & DBs', 2026, 3, 2, 'In Progress', false, 'Execution', 2, 'act-ws-1'],
      ['act-ws-4', 'p1789623134293', 'Production Wave 2: Publishing & Web Apps', 2026, 5, 2.5, 'Not Started', false, 'Execution', 2, 'act-ws-1'],
      ['act-ws-5', 'p1789623134293', 'Post-Migration Soak & Decommissioning', 2026, 7, 1.5, 'Not Started', true, 'Review', 1, ''],
      ['act-fo-1', 'p1789623134294', 'Cloud Cost Visibility & Tagging Governance', 2026, 0, 2, 'Completed', true, 'Planning', 1, ''],
      ['act-fo-2', 'p1789623134294', 'Anomaly Detection & Slack Alerts Bot', 2026, 1, 2, 'In Progress', false, 'Execution', 2, 'act-fo-1'],
      ['act-fo-3', 'p1789623134294', 'Automated Rightsizing Policies (Dev/Stage)', 2026, 3, 2, 'Not Started', false, 'Execution', 2, 'act-fo-1'],
      ['act-fo-4', 'p1789623134294', 'FinOps Executive Dashboard & Target Review', 2026, 5, 1, 'Not Started', true, 'Review', 1, ''],
      ['act-cms-1', 'p1789623134295', 'Vendor Evaluation & Headless CMS Selection', 2026, 0, 2.5, 'Completed', true, 'Planning', 1, ''],
      ['act-cms-2', 'p1789623134295', 'Core API & Schema Modeling', 2026, 2, 2, 'In Progress', false, 'Execution', 2, 'act-cms-1'],
      ['act-cms-3', 'p1789623134295', 'Editorial Workflow & Rich Text Pilot', 2026, 4, 2.5, 'Not Started', false, 'Execution', 2, 'act-cms-1'],
      ['act-cms-4', 'p1789623134295', 'Omnichannel Distribution Engine & CDN Sync', 2026, 6, 2, 'Not Started', true, 'Execution', 2, 'act-cms-1'],
      ['act-dw-1', 'p1789623134296', 'Enterprise Data Architecture Blueprint', 2026, 0, 2, 'Completed', true, 'Planning', 1, ''],
      ['act-dw-2', 'p1789623134296', 'CDC Pipeline Ingestion (Oracle & Postgres)', 2026, 2, 2.5, 'In Progress', false, 'Execution', 2, 'act-dw-1'],
      ['act-dw-3', 'p1789623134296', 'Semantic Layer & Subscriber Mart Modeling', 2026, 4, 2, 'Not Started', false, 'Execution', 2, 'act-dw-1'],
      ['act-zt-1', 'p1789623134297', 'Identity Provider & MFA Hardening', 2026, 0, 1.5, 'Completed', true, 'Planning', 1, ''],
      ['act-zt-2', 'p1789623134297', 'ZTNA Client Pilot (Engineering Team)', 2026, 1, 2, 'In Progress', true, 'Execution', 2, 'act-zt-1'],
      ['act-zt-3', 'p1789623134297', 'Full Company VPN Sunset & Decommissioning', 2026, 3, 3, 'Not Started', true, 'Execution', 1, '']
    ];
    activitiesSheet.getRange(2, 1, initialActivities.length, initialActivities[0].length).setValues(initialActivities);
  }

  var raidSheet = ss.getSheetByName('RaidLog');
  if (raidSheet && raidSheet.getLastRow() <= 1) {
    var initialRaid = [
      ['raid-ws-1', 'p1789623134293', 'Risk', 'Legacy 32-bit printing driver incompatibility with Windows 2022', 'Vendor engagement for certified 64-bit drivers or containerized spooler service', 'Chong Ai Chung', 'Open', '2026-01-10T00:00:00.000Z', '2026-03-31T00:00:00.000Z'],
      ['raid-fo-1', 'p1789623134294', 'Dependency', 'Requires AWS IAM Cross-Account role approval from InfoSec', 'Submit formal RFC and architecture exception review', 'Tan Boon Wee', 'Open', '2026-02-01T00:00:00.000Z', '2026-03-15T00:00:00.000Z'],
      ['raid-cms-1', 'p1789623134295', 'Risk', 'Peak breaking news publishing spike during major elections', 'Load testing at 5x normal throughput and edge caching with Cloudflare Workers', 'Chua Wei Min', 'Open', '2026-02-15T00:00:00.000Z', '2026-05-30T00:00:00.000Z']
    ];
    raidSheet.getRange(2, 1, initialRaid.length, initialRaid[0].length).setValues(initialRaid);
  }

  var tasksSheet = ss.getSheetByName('Tasks');
  if (tasksSheet && tasksSheet.getLastRow() <= 1) {
    var initialTasks = [
      ['task-ws-1', 'p1789623134293', '2026-02-28T00:00:00.000Z', 'Finalize Wave 1 Maintenance Window', 'Coordinate with Editorial & Circulation teams for 2-hour downtime window on Sunday 2 AM.', 'Completed'],
      ['task-fo-1', 'p1789623134294', '2026-03-10T00:00:00.000Z', 'Review Unattached EBS Volumes Cleanup', 'Identify unattached EBS volumes older than 30 days and apply automated snapshot-then-delete policy.', 'Pending']
    ];
    tasksSheet.getRange(2, 1, initialTasks.length, initialTasks[0].length).setValues(initialTasks);
  }

  clearDashboardCache();
}

function getSampleProjectsData() {
  return [
    {
      id: 'p1789623134293',
      name: 'Windows Servers OS Upgrade (Phase 2)',
      department: 'Infra & Ops',
      projectType: 'Key Project',
      sponsor: 'Jeffrey Toh',
      manager: 'Samuel Lim',
      techLead: 'Chong Ai Chung',
      teamMembers: 'Ang Lian Ann, Ramakrishna Annepu, Adlin Huang, Ng Kim Yong, Anton Manoj',
      objective: "Upgrade 184 legacy Windows Servers in 2 Phases (94 x 2016, 93 x 2019) to Windows Server 2022/2025. Strengthen cybersecurity posture and enhance infrastructure sustainability.",
      scope: "- Upgrade 93 legacy on-prem 2019 servers to 2022 or 2025\\n- Controlled batch upgrades\\n- Mitigate cyber risks and ensure compliance",
      budget: '$350K',
      actualSpend: '$120K',
      overallStatus: 'On Track',
      activities: [
        { id: 'act-ws-1', projectId: 'p1789623134293', name: 'Phase 1 Audit & Compatibility Assessment', startYear: 2026, startMonth: 0, duration: 2, status: 'Completed', isMilestone: true, category: 'Planning', level: 1, comments: [] },
        { id: 'act-ws-2', projectId: 'p1789623134293', name: 'Pilot Batch OS Upgrade (10 Servers)', startYear: 2026, startMonth: 2, duration: 1.5, status: 'Completed', isMilestone: true, category: 'Execution', level: 2, parentActivityId: 'act-ws-1', comments: [] },
        { id: 'act-ws-3', projectId: 'p1789623134293', name: 'Production Wave 1: Core Infra & DBs', startYear: 2026, startMonth: 3, duration: 2, status: 'In Progress', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-ws-1', comments: [] },
        { id: 'act-ws-4', projectId: 'p1789623134293', name: 'Production Wave 2: Publishing & Web Apps', startYear: 2026, startMonth: 5, duration: 2.5, status: 'Not Started', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-ws-1', comments: [] },
        { id: 'act-ws-5', projectId: 'p1789623134293', name: 'Post-Migration Soak & Decommissioning', startYear: 2026, startMonth: 7, duration: 1.5, status: 'Not Started', isMilestone: true, category: 'Review', level: 1, comments: [] }
      ],
      raidItems: [
        { id: 'raid-ws-1', projectId: 'p1789623134293', type: 'Risk', description: 'Legacy 32-bit printing driver incompatibility with Windows 2022', treatmentAction: 'Vendor engagement for certified 64-bit drivers or containerized spooler service', owner: 'Chong Ai Chung', status: 'Open', startDate: '2026-01-10T00:00:00.000Z', endDate: '2026-03-31T00:00:00.000Z', comments: [] }
      ],
      tasks: [
        { id: 'task-ws-1', projectId: 'p1789623134293', date: '2026-02-28T00:00:00.000Z', name: 'Finalize Wave 1 Maintenance Window', details: 'Coordinate with Editorial & Circulation teams for 2-hour downtime window on Sunday 2 AM.', status: 'Completed' }
      ]
    },
    {
      id: 'p1789623134294',
      name: 'Cloud FinOps & Cost Governance Automation',
      department: 'Infra & Ops',
      projectType: 'Key Project',
      sponsor: 'Jeffrey Toh',
      manager: 'Samuel Lim',
      techLead: 'Tan Boon Wee',
      teamMembers: 'Goh Wei Kiat, Nurul Huda',
      objective: 'Implement real-time cloud cost anomaly detection, automated idle resource rightsizing, and unit economics tracking across AWS and GCP to achieve 22% annual cloud OPEX savings.',
      scope: '- Multi-cloud cost anomaly alerts\\n- Automated EBS & EC2 rightsizing\\n- FinOps KPIs dashboard',
      budget: '$180K',
      actualSpend: '$65K',
      overallStatus: 'On Track',
      activities: [
        { id: 'act-fo-1', projectId: 'p1789623134294', name: 'Cloud Cost Visibility & Tagging Governance', startYear: 2026, startMonth: 0, duration: 2, status: 'Completed', isMilestone: true, category: 'Planning', level: 1, comments: [] },
        { id: 'act-fo-2', projectId: 'p1789623134294', name: 'Anomaly Detection & Slack Alerts Bot', startYear: 2026, startMonth: 1, duration: 2, status: 'In Progress', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-fo-1', comments: [] },
        { id: 'act-fo-3', projectId: 'p1789623134294', name: 'Automated Rightsizing Policies (Dev/Stage)', startYear: 2026, startMonth: 3, duration: 2, status: 'Not Started', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-fo-1', comments: [] },
        { id: 'act-fo-4', projectId: 'p1789623134294', name: 'FinOps Executive Dashboard & Target Review', startYear: 2026, startMonth: 5, duration: 1, status: 'Not Started', isMilestone: true, category: 'Review', level: 1, comments: [] }
      ],
      raidItems: [
        { id: 'raid-fo-1', projectId: 'p1789623134294', type: 'Dependency', description: 'Requires AWS IAM Cross-Account role approval from InfoSec', treatmentAction: 'Submit formal RFC and architecture exception review', owner: 'Tan Boon Wee', status: 'Open', startDate: '2026-02-01T00:00:00.000Z', endDate: '2026-03-15T00:00:00.000Z', comments: [] }
      ],
      tasks: [
        { id: 'task-fo-1', projectId: 'p1789623134294', date: '2026-03-10T00:00:00.000Z', name: 'Review Unattached EBS Volumes Cleanup', details: 'Identify unattached EBS volumes older than 30 days and apply automated snapshot-then-delete policy.', status: 'Pending' }
      ]
    },
    {
      id: 'p1789623134295',
      name: 'Newsroom CMS Modernization & Headless Architecture',
      department: 'Product & Tech',
      projectType: 'Key Project',
      sponsor: 'Eugene Wee',
      manager: 'Samuel Lim',
      techLead: 'Chua Wei Min',
      teamMembers: 'Sarah Tan, Derrick Lee, Keith Wong',
      objective: 'Modernize editorial publishing workflow with a headless multi-tenant CMS, reducing article publishing latency by 40% and enabling omnichannel distribution across all news titles.',
      scope: '- Headless CMS migration\\n- Real-time collaborative editor\\n- Media asset workflow automation',
      budget: '$500K',
      actualSpend: '$210K',
      overallStatus: 'In Progress',
      activities: [
        { id: 'act-cms-1', projectId: 'p1789623134295', name: 'Vendor Evaluation & Headless CMS Selection', startYear: 2026, startMonth: 0, duration: 2.5, status: 'Completed', isMilestone: true, category: 'Planning', level: 1, comments: [] },
        { id: 'act-cms-2', projectId: 'p1789623134295', name: 'Core API & Schema Modeling', startYear: 2026, startMonth: 2, duration: 2, status: 'In Progress', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-cms-1', comments: [] },
        { id: 'act-cms-3', projectId: 'p1789623134295', name: 'Editorial Workflow & Rich Text Pilot', startYear: 2026, startMonth: 4, duration: 2.5, status: 'Not Started', isMilestone: false, category: 'Execution', level: 2, parentActivityId: 'act-cms-1', comments: [] },
        { id: 'act-cms-4', projectId: 'p1789623134295', name: 'Omnichannel Distribution Engine & CDN Sync', startYear: 2026, startMonth: 6, duration: 2, status: 'Not Started', isMilestone: true, category: 'Execution', level: 2, parentActivityId: 'act-cms-1', comments: [] }
      ],
      raidItems: [
        { id: 'raid-cms-1', projectId: 'p1789623134295', type: 'Risk', description: 'Peak breaking news publishing spike during major elections', treatmentAction: 'Load testing at 5x normal throughput and edge caching with Cloudflare Workers', owner: 'Chua Wei Min', status: 'Open', startDate: '2026-02-15T00:00:00.000Z', endDate: '2026-05-30T00:00:00.000Z', comments: [] }
      ],
      tasks: []
    }
  ];
}
`;

export const GOOGLE_SHEET_TABS_SCHEMA = [
  {
    name: 'Projects',
    columns: ['id', 'name', 'sponsor', 'manager', 'techLead', 'teamMembers', 'objective', 'scope', 'budget', 'actualSpend', 'overallStatus', 'department', 'projectType']
  },
  {
    name: 'Activities',
    columns: ['id', 'projectId', 'name', 'startYear', 'startMonth', 'duration', 'status', 'isMilestone', 'category', 'level', 'parentActivityId']
  },
  {
    name: 'RaidLog',
    columns: ['id', 'projectId', 'type', 'description', 'treatmentAction', 'owner', 'status', 'startDate', 'endDate']
  },
  {
    name: 'Tasks',
    columns: ['id', 'projectId', 'date', 'name', 'details', 'status']
  },
  {
    name: 'Comments',
    columns: ['id', 'activityId', 'timestamp', 'userEmail', 'commentText']
  },
  {
    name: 'RaidComments',
    columns: ['id', 'raidId', 'timestamp', 'userEmail', 'commentText']
  },
  {
    name: 'ActionLog',
    columns: ['timestamp', 'email', 'actionType', 'targetName', 'details']
  }
];
